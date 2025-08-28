import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useDispatch } from "react-redux";
import DynamicInput from "components/input/WithLabel/DynamicInput";
import contentTypeService from "services/contentTypeServices";
import { Message } from "components/Dialog/utils";
import "../style.scss";

const contentInfo = ({ caseObject, contentSelect, listContent, setListContent }) => {
  const dispatch = useDispatch();
  const [fields, setFields] = useState(null);

  const changeValue = (v, field) => {
    const newFields = fields.map((item) => {
      if (item.id === field.id) {
        item.value = v;
      }
      return item;
    });
    setFields(newFields);

    const value = [];
    fields.map((item) => {
      value.push({ name: item.name, value: item.value, id: item.id });
    });
    const dataUpdate = {
      value: value,
    };
    contentTypeService.updateValue(contentSelect.id, dataUpdate).then((res) => {
      dispatch(Message.Success.Edit(""));
    });
    const contentIndex = listContent.findIndex((item) => item.id === contentSelect.id);
    const newListContent = [...listContent];
    newListContent[contentIndex].value = value;
    setListContent(newListContent);
  };

  useEffect(() => {
    if (contentSelect && contentSelect.contentType) {
      const f = contentSelect.contentType.fields;
      let vl = contentSelect.value ?? [];
      if (!Array.isArray(vl)) {
        vl = [];
      }
      f.map((item) => {
        let value = "";
        vl.map((v) => {
          if (v.name === item.name) {
            value = v.value;
          }
        });
        item.value = value;
      });
      setFields(f);
    }
  }, [contentSelect]);

  useEffect(() => {
    setFields(null);    
  }, [caseObject]);

  return (
    <div className="widget-item">
      <div className="widget-item_header">
        <h6 className="m-0 text-white">Content Detail</h6>
      </div>
      <div
        className="d-flex pt-1"
        style={{
          width: "100%",
          flex: 1,
          height: "100%",
          overflow: "hidden",
        }}
      >
        <div className="custom-scrollbar-css vstack p-1 overflow-scroll">
          <div
            className="list-fields"
          >
            {fields &&
              fields.map((field, index) => (
                <DynamicInput
                  key={index}
                  value={field.value}
                  inputType={field.type}
                  label={field.name}
                  placeholder={field.placeholder}
                  change={(v) => changeValue(v, field)}
                  helperText={null}
                  portalId="root"
                />
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default contentInfo;
