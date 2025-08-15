import React, { useRef, useEffect } from 'react';
import SunEditor, { buttonList } from 'suneditor-react';
import 'suneditor/dist/css/suneditor.min.css';

const RichtextEditor = (props) => {
  const editorRef = useRef();
  useEffect(() => {
    // Get underlining core object here
    // Notice that useEffect is been used because you have to make sure the editor is rendered.
  }, []);
  return (
    <div>
      <SunEditor
        ref={props.editorRef || editorRef}
        setOptions={{
          height: props.height || 300,
          buttonList: [
            // ['font', 'fontSize', 'formatBlock'],
            // ['paragraphStyle', 'blockquote'],
            [
              'bold',
              'underline',
              'italic',
              'strike',
              'subscript',
              'superscript',
            ],
            ['list', 'align', 'horizontalRule', 'lineHeight'],
            ['fontColor', 'hiliteColor', 'textStyle'],
            ['removeFormat'],
            ['outdent', 'indent'],
            ['table'], // You must add the 'katex' library at options to use the 'math' plugin.
            // ['imageGallery'], // You must add the "imageGalleryUrl".
            ['fullScreen', 'showBlocks', 'codeView'],
            ['preview', 'print'],
            // ['save', 'template'],
            // ['dir', 'dir_ltr', 'dir_rtl'],
            // '/', Line break
            ['undo', 'redo'],
          ],
        }}
        setContents={props.defaultContents}
        placeholder="Type the body here..."
        onChange={props.onChangeRichtext}
      />
    </div>
  );
};
export default RichtextEditor;
