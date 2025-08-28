import gradio as gr
import re
import httpx
import json
import os
import requests
import mimetypes
CHAT_URL=BASE_URL=os.environ.get("CHAT_URL","http://localhost:8012")
VISUALIZATION_PATH=str(os.path.join(CHAT_URL,"visualize/v1/visualize_sql"))
RUN_SQL_PATH=str(os.path.join(CHAT_URL,"v1/text2sql/sql_handler/execute"))
REGISTER_SQL_CONNECTION=str(os.path.join(CHAT_URL,"v1/text2sql/sql_handler/register"))

import time

def upload_file(file: str, space_id: str):
    try:
        with open(file, "rb") as f:
            filename = os.path.basename(file)
            mime_type = mimetypes.guess_type(filename)[0] or "application/octet-stream"
            files = {
                "file": (filename, f, mime_type)
            }

            response = requests.post(
                f"{BASE_URL}/file/v2/upload",
                params={"space_id": space_id or "None"},
                files=files,
            )

        response.raise_for_status()
        data = response.json()
        task_id = data.get("task_id")
        task_status = data.get("task_status")

        status_msg = f"Uploaded: {filename}\nTask ID: {task_id}\nInitial Status: {task_status}\n"

        # Poll the task endpoint until completion
        for _ in range(20):  # max 40 seconds
            time.sleep(2)
            task_response = requests.get(
                f"{BASE_URL}/file/v2/task/{task_id}",
                params={"space_id": space_id or "None"},
            )
            task_response.raise_for_status()
            task_data = task_response.json()

            current_status = task_data.get("task_status", "unknown").lower()
            if current_status in ["success", "failed"]:
                return f"{status_msg}Final Status: {current_status.upper()}"
            status_msg += f"Polling... Status: {current_status}\n"

        return f"{status_msg}Timed out waiting for task to complete."

    except Exception as e:
        return f"Upload failed: {e}"

def delete_file(filenames, space_id):
    results = []
    print(filenames)
    for filetuple in filenames:
        filename=filetuple[0]
        if filename.startswith("Error") or filename == "<No files found>":
            results.append(f"Cannot delete this item: {filename}")
            continue
        try:
            response = requests.post(
                f"{BASE_URL}/file/v2/delete",
                json={"filename": filename, "space_id": space_id or "None"},
            )
            response.raise_for_status()
            data = response.json()
            if data.get("error"):
                results.append(f"Delete failed for {filename}: {data['error']}")
            else:
                results.append(f"Deleted: {data['filename']}")
        except Exception as e:
            results.append(f"Delete failed for {filename}: {e}")
    return "\n".join(results)
def extract_sql_from_text(text: str) -> str | None:
    # Detect SQL in markdown code block or common SELECT/UPDATE pattern
    match = re.search(r"```sql\s+(.*?)```", text, re.DOTALL)
    if match:
        return match.group(1).strip()

    # Fallback simple heuristic
    fallback = re.search(r"(SELECT|UPDATE|INSERT|DELETE)\s+.+?;", text, re.IGNORECASE | re.DOTALL)
    if fallback:
        return fallback.group(0).strip()

    return None

def stream_chat_with_states(user_input: str, url: str, space_id: str, history=None):
    print(user_input,url,space_id,history)
    if history is None:
        history = []

    headers = {"Content-Type": "application/json"}
    payload = {"query": user_input, "space_id": space_id}

    full_response = ""
    states_log = []

    previous_state = None
    last_outputs = []
    debug_info=""
    with requests.post(url, json=payload, headers=headers, stream=True, timeout=120) as response:
        for line in response.iter_lines():
            if not line.strip():
                continue
            try:
                data = json.loads(line)
                state = data.get("state")
                metadata = data.get("metadata", {})

                if state != previous_state:
                    states_log.append(f"\n**{state}**:\n")
                    previous_state = state
                    last_outputs = []

                if "response" in metadata:
                    rep = metadata.get('response', '')
                    last_outputs.append(rep)
                    states_log.append(rep)

                full_response = "".join(last_outputs)
                debug_info = "<details open><summary>Last intermediate states</summary>\n"
                debug_info += "".join(states_log).replace("\n","<br/>")
                debug_info += "</details>"

                if history and isinstance(history[-1], dict) and history[-1].get("role") == "assistant":
                    history[-1]["content"] = full_response
                else:
                    history.append({"role": "assistant", "content": full_response})

                yield history, debug_info, ""

            except json.JSONDecodeError:
                continue

    sql_code = extract_sql_from_text(full_response)
    yield history, debug_info, sql_code

def run_sql_code(sql_code: str, sql_history_list: list, space_id: str):
    print({"sql": sql_code,"space_id":space_id})
    url = RUN_SQL_PATH
    try:
        response = requests.post(url, json={"sql": str(sql_code),"space_id":str(space_id)})
        response.raise_for_status()
        sql_history_list.append(sql_code)  # Store on success
        return f"✅ SQL Executed on {space_id}:\n```\n{response.text}\n```", sql_history_list
    except Exception as e:
        return f"❌ Error executing SQL on {space_id}: {e}", sql_history_list
def create_chat_tab(label: str, url: str, kb_state:gr.State):
    with gr.Tab(label):
        gr.Markdown(f"## {label}")
        sql_state = gr.State("")
        chatbot = gr.Chatbot(label="Assistant",type="messages")
        debug_panel = gr.HTML()
        txt = gr.Textbox(label="Your message", placeholder="Type here...")
        with gr.Column(visible=False) as execute_section:
            gr.Markdown("## Execute SQL")
            with gr.Row():
                with gr.Column():
                    detected_sql=gr.Markdown(label="Detected SQL")
                    sql_state.change(lambda value: gr.update(value=value),inputs=[sql_state],outputs=[detected_sql])
                    sql_state.change(lambda value: gr.update(visible=bool(value)),inputs=[sql_state],outputs=[execute_section])
                    sql_button = gr.Button("💥 Run SQL")
                sql_result = gr.Markdown(label="Result")
        

        def user_submit(message, history):
            history = history or []
            history.append({
                "content":message, "role":"user"
            })  # user message, empty bot response initially
            return "", history

        def bot_response(history, space_id):
            # Find the last user message content
            user_msg = None
            for h in reversed(history):
                if h.get("role") == "user":
                    user_msg = h.get("content")
                    break

            if user_msg is None:
                # No user message found, nothing to respond
                return

            full_input = f"{user_msg}"  # Optionally include space_id in the prompt

            last_assistant_response = ""
            last_sql_code = ""

            for new_history, debug_info, sql_code in stream_chat_with_states(full_input, url, space_id=space_id, history=history):
                # Get last assistant message content
                if new_history and new_history[-1].get("role") == "assistant":
                    last_assistant_response = new_history[-1]["content"]
                else:
                    last_assistant_response = ""

                last_sql_code = sql_code

                sql_visible = bool(last_sql_code)
                # Yield partial updates for Gradio or other UI components
                yield new_history, debug_info, last_sql_code, ""
        txt.submit(user_submit, inputs=[txt, chatbot], outputs=[txt, chatbot]).then(
            bot_response,
            inputs=[chatbot, kb_state],
            outputs=[chatbot, debug_panel, sql_state, sql_result]
        )

        sql_button.click(run_sql_code, inputs=[detected_sql, sql_history, kb_state], outputs=[sql_result, sql_history])


with gr.Blocks() as demo:
    sql_history = gr.State([])
    kb_state = gr.State("KB_03")
    with gr.Row():
        with gr.Column():
            gr.Markdown("## 🧠 Chat Data")
            _chosen_kb= gr.Markdown(lambda: f"<span style='color: red;'>Chosen Knowledge Base For Chat: {kb_state.value}</span>")
            kb_state.change(lambda val:f"<span style='color: red;'>Chosen Knowledge Base For Chat: {val}</span>",inputs=kb_state,outputs=_chosen_kb)

    with gr.Tabs():
        create_chat_tab("Chat Data", str(os.path.join(CHAT_URL,"v1/text2sql/stream/chatda")), kb_state)
        create_chat_tab("Text2SQL", str(os.path.join(CHAT_URL,"v1/text2sql/stream/chat")), kb_state)
        create_chat_tab("Text2DBT", str(os.path.join(CHAT_URL,"v1/text2sql/stream/chatdbt")), kb_state)
        with gr.Tab("🕘 SQL History"):
            gr.Markdown("### Executed SQL Queries")

            history_dropdown = gr.Dropdown(label="Select SQL Query", choices=[], multiselect=False)
            visualize_btn = gr.Button("📊 Visualize")
            viz_output = gr.Image(label="Visualization")

            def update_dropdown(sql_list):
                return gr.update(choices=list(reversed(sql_list)))  # show latest first

            def visualize_sql(query: str):
                if not query:
                    return None
                url = VISUALIZATION_PATH
                try:
                    res = httpx.post(url, json={"query": query})
                    res.raise_for_status()
                    # If the API returns raw image bytes:
                    return res.content  # OR use `res.json()['image_url']` if it's a URL
                except Exception as e:
                    return None

            sql_history.change(update_dropdown, sql_history, history_dropdown)
            visualize_btn.click(visualize_sql, history_dropdown, viz_output)
        with gr.Tab("⚙️ Select Current KB"):
            with gr.Column():
                kb_input = gr.Textbox(placeholder="Add fact or context to KB...",label="Change KB")
                add_kb_btn = gr.Button("Set")
            def add_to_kb(new_fact, current_kb):
                updated = new_fact
                return updated, ""
            add_kb_btn.click(add_to_kb, [kb_input, kb_state], [kb_state, kb_input])
        with gr.Tab("🔌 Connection Settings"):
            gr.Markdown("### Configure Your Connection")

            space_input = gr.Textbox(label="Space ID", placeholder="None or custom space ID")
            provider_input = gr.Textbox(value="inhouse",label="Provider", placeholder="e.g: postgres, snowflake")
            url = gr.Textbox(value="http://10.201.25.16:30001/execute/",label="Connection URL", placeholder="e.g: postgres, snowflake")
            username = gr.Textbox(label="Username", placeholder="e.g: ducna")
            submit_button = gr.Button("Save Connection")
            connection_output = gr.Markdown()

            def submit_connection(space_id, provider, username:str,url:str):
                try:
                    metadata = {}
                    if username:
                        metadata["username"]=username
                    if url:
                        metadata["connection_string"]=url
                    payload = {
                        "provider": provider,
                        "connection_metadata": metadata,
                        "space_id": space_id or None
                    }
                    print(payload)
                    response = requests.post(REGISTER_SQL_CONNECTION, json=payload)
                    print(response.text)
                    response.raise_for_status()
                    return f"✅ Connection set successfully:\n```json\n{json.dumps(payload, indent=2)}\n```"
                except json.JSONDecodeError:
                    return "❌ Error: `connection_metadata` must be valid JSON."
                except Exception as e:
                    print(e)
                    return f"❌ Failed to set connection: {e}"

            submit_button.click(
                submit_connection,
                inputs=[space_input, provider_input, username,url],
                outputs=connection_output
            )

        with gr.Tab("📁 Files"):
            with gr.Row():
                space_id_input = gr.Textbox(label="Space ID", placeholder="Optional space_id",value=lambda:kb_state.value)
            with gr.Tab("View Files"):
                with gr.Column():
                    files_text=gr.Markdown()
                    files_output = gr.CheckboxGroup(label="Files", choices=[], interactive=True)
                    list_btn = gr.Button(lambda:f"List Files in {space_id_input.value.strip() if space_id_input.value and space_id_input.value.strip() else '...'}")
                    space_id_input.change(
                        lambda value: gr.update(value=f"List Files in {value.strip() if value and value.strip() else '...'}"),
                        inputs=[space_id_input],
                        outputs=[list_btn]
                    )
                    delete_btn = gr.Button("🗑️ Delete Selected File",visible=False)
                    files_output.change(lambda val: gr.update(visible=bool(val)),inputs=[files_output],outputs=[delete_btn])
            with gr.Tab("Upload Files"):
                with gr.Row():
                    with gr.Column():
                        file_upload = gr.File(label="Upload File")
                        upload_btn = gr.Button(lambda: f"Upload to {space_id_input.value.strip() if space_id_input.value and space_id_input.value.strip() else '...'}")
                        space_id_input.change(
                            lambda value: gr.update(value=f"Upload to {value.strip() if value.strip() else '...'}"),
                            inputs=[space_id_input],
                            outputs=[upload_btn]
                        )
                    upload_output = gr.Textbox(label="Upload Status")
            def list_files(space_id):
                try:
                    response = requests.get(
                        f"{BASE_URL}/file/v2/list",
                        params={"space_id": space_id or "None"},
                    )
                    response.raise_for_status()
                    data = response.json()
                    files = data.get("files", [])
                    return (f"Found {len(files)} files in {space_id}" if files else "No files found."),gr.update(choices=[(item,[item,i]) for i,item in enumerate(files)],value=[])
                except Exception as e:
                    return f"Error fetching files: {e}",gr.update(choices=[])
            list_btn.click(fn=list_files, inputs=space_id_input, outputs=[files_text,files_output])
            upload_btn.click(fn=upload_file, inputs=[file_upload, space_id_input], outputs=upload_output)
            delete_btn.click(fn=delete_file, inputs=[files_output, space_id_input], outputs=files_text).then(
                fn=list_files, inputs=space_id_input, outputs=[files_text,files_output]
            )
if __name__=="__main__":
    demo.launch()