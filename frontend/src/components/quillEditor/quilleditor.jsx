import React, { useState } from 'react';
import Button from 'react-bootstrap/Button';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css'; // Import Quill styles

const defaultContent = ``;

const Editor = ({ onContentChange, placeholder, onCancel, comment }) => {
  const [editorHtml, setEditorHtml] = useState(comment ? comment : defaultContent);
  const [theme, setTheme] = useState('snow');

  const modules = {
    toolbar: [
      [{ header: '1' }, { header: '2' }, { font: [] }],
      [{ size: [] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
      ['link'],
      ['clean'],
    ],
    clipboard: {
      // toggle to add extra line breaks when pasting HTML:
      matchVisual: false,
    },
  };

  const formats = [
    'header',
    'font',
    'size',
    'bold',
    'italic',
    'underline',
    'strike',
    'blockquote',
    'list',
    'bullet',
    'indent',
    'link',
    'image',
    'video',
  ];

  const handleEditorChange = (html) => {
    setEditorHtml(html); 
  };

  const handleSave = () => {
    onContentChange(editorHtml); 
  };
  const handleCancel = (newTheme) => {
    onCancel();
  };

  return (
    <div>
      <ReactQuill
        theme={theme}
        onChange={handleEditorChange}
        value={editorHtml}
        modules={modules}
        formats={formats}
        bounds={'.app'}
        placeholder={placeholder}
      />
      <div className='mt-2 d-flex gap-2'>
        <Button variant='info' className="rounded-pill" onClick={handleSave}>Save</Button>
        <Button variant="light" onClick={handleCancel} className="rounded-pill">
          Cancel
        </Button>
      </div>
    </div>
  );
};

export default Editor;