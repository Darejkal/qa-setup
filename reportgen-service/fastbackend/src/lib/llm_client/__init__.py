import typing as tp
import logging
from .llamacpp import LlamaCPPServer,StatedOpenAI,messages_to_prompt_llama3,completion_to_prompt_llama3

def llm_factory(
    provider: str = "openai",
    model: str = "gpt-4o-mini",
    api_base: tp.Optional[str] = None,
    api_key: str = "sk-no-key-required",
    system_prompt: str = "You are a helpful AI",
    extra_init_kwargs:tp.Optional[tp.Dict[str,tp.Any]]={},
    **generate_kwargs,
):
    provider = provider.lower()
    if provider == "openai":
        llm = StatedOpenAI(
            api_base=api_base,
            api_key=api_key,
            model=model,
            generate_kwargs=generate_kwargs,
            system_prompt=system_prompt,
            **extra_init_kwargs
        )
    elif provider =="perplexity":
        from .perplexity import Perplexity
        llm = Perplexity(
            api_base=api_base,
            api_key=api_key,
            model=model,
            generate_kwargs=generate_kwargs,
            system_prompt=system_prompt,
            **extra_init_kwargs
        )
    elif provider == "google":
        from .google_genai import StatedGoogleGenAI
        llm = StatedGoogleGenAI(
            api_base=api_base,
            api_key=api_key,
            model=model,
            generate_kwargs=generate_kwargs,
            system_prompt=system_prompt,  
            **extra_init_kwargs 
        )
    else:
        if provider != "llamacpp":
            logging.warning(
                "No valid provider for llamacpp specified, fallback to llamacpp."
            )
        llama_kwargs = {}
        if "llama" in model:
            llama_kwargs = {
                "messages_to_prompt": messages_to_prompt_llama3,
                "completion_to_prompt": completion_to_prompt_llama3,
            }
        llm = LlamaCPPServer(
            **{
                "base_url": api_base,
                "api_key": api_key,
                "model_name": model,
                "system_prompt": system_prompt,
                "generate_kwargs": generate_kwargs,
            },
            **llama_kwargs,
            **extra_init_kwargs
        )
    return llm
