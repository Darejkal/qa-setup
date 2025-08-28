import React, { useCallback, useEffect, useState } from "react";

import {
  Button,
  IconButton,
  Tooltip,
  MenuItem,
  Popover,
  Box,
  Typography,
  Grid,
} from "@mui/material";
import { Button, Popover } from "react-bootstrap";
import ManageSearchIcon from "@mui/icons-material/ManageSearch";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import searchServices from "services/searchServices";
import InputELWithIcon from "components/input/InputELWithIcon";
import DeleteIcon from "components/Icons/DeleteIcon";
import { TextButton } from "helpers/textButton";
import AuditService from "services/auditServices";
import searchIcon from "../../../assets/icons/search-icon.svg";
import useStyles from "../../Input/Selection.style";

export default function History({ update, type, needUpdateHistory, title }) {
  const style = useStyles();
  const [historySearchData, setHistorySearchData] = React.useState([]);
  const [filteredHistory, setFilteredHistory] = React.useState([]);

  const [anchorEl, setAnchorEl] =
    (React.useState < null) | (HTMLElement > null);
  const isListHistoryVisible = Boolean(anchorEl);
  const [searchStr, setSearchStr] = React.useState("");
  const handleCloseHistory = () => {
    setAnchorEl(null);
  };
  const handleClickHistory = (item) => {
    update(item);
    setAnchorEl(null);
  };

  const handleChangeKeyValue = (e) => {
    setFilteredHistory(historySearchData);
    const vl = e.target.value;
    setSearchStr(vl);

    const filteredItems = historySearchData.filter((item) =>
      item.name.toLowerCase().includes(vl.toLocaleLowerCase())
    );
    if (e.target.value !== "") {
      setFilteredHistory(filteredItems);
    }
  };
  const idSelect = isListHistoryVisible ? "simple-popover" : undefined;
  const handleHistoryList = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const fetchSearchHistory = useCallback(async () => {
    const response = await searchServices.fetchAllHistoryQuery(type);
    if (response.status === 200 && response.data.code === 2000) {
      setHistorySearchData(response.data.data);
      setFilteredHistory(response.data.data);
    }
  }, [type]);

  const handleDeleteHistory = async (item) => {
    const response = await searchServices.deleteHistory(item.id);
    if (response.status === 200 && response.data.code === 2000) {
      fetchSearchHistory();
      AuditService.addADeletionAudit({
        objectId: item.id,
        objectName: item.name,
        objectType: `${title} - History`,
      });
    }
  };
  const [updateLocal, setUpdateLocal] = useState(true);
  useEffect(() => {
    if (type) {
      if (updateLocal) {
        fetchSearchHistory();
        setUpdateLocal(false);
      }
      if (needUpdateHistory) {
        fetchSearchHistory();
        setUpdateLocal(false);
      }
    }
  }, [fetchSearchHistory, needUpdateHistory, type, updateLocal]);

  const generateClass = (i) => {
    if (i % 2 === 0) {
      return style.even;
    }
    return style.old;
  };
  return (
    <>
      <Tooltip title="Show the history of queries">
        <Button
          aria-describedby={idSelect}
          className="search-ui__button rounded-pill"
          id="history-button"
          onClick={handleHistoryList}
        >
          <ManageSearchIcon style={{ color: "#006bb4", fontSize: "20" }} />
          <KeyboardArrowDownIcon style={{ color: "#006bb4", fontSize: "20" }} />
        </Button>
      </Tooltip>

      <Popover
        id={idSelect}
        open={isListHistoryVisible}
        anchorEl={anchorEl}
        onClose={handleCloseHistory}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        className="custom-popover"
      >
        <Box sx={{ width: "400px", maxHeight: "600px" }}>
          <Grid sx={{ my: 2, mx: 1 }}>
            <InputELWithIcon
              value={searchStr}
              change={handleChangeKeyValue}
              startIconBtn={searchIcon}
              placeholder="Enter Name of History Search"
            />
          </Grid>

          {filteredHistory && filteredHistory.length > 0 ? (
            filteredHistory.map((item, index) => (
              <MenuItem
                className={generateClass(index)}
                key={item.id}
                value={item.name}
                sx={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "0px",
                  paddingLeft: "10px",
                  fontSize: "13px",
                  color: "#444549",
                  mb: 1,
                }}
              >
                <Button
                  className="btn rounded-pill"
                  title={item.name}
                  onClick={() => handleClickHistory(item)}
                >
                  {item.name.length > 40
                    ? `${item.name.slice(0, 40)} ...`
                    : item.name}
                </Button>
                <Tooltip title="Delete history">
                  <IconButton
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteHistory(item);
                    }}
                  >
                    <DeleteIcon width="14" height="14" />
                  </IconButton>
                </Tooltip>
              </MenuItem>
            ))
          ) : (
            <Box display="flex" justifyContent="center" sx={{ p: 2 }}>
              {searchStr ? (
                <Typography variant="body2">No match found.</Typography>
              ) : (
                <Typography variant="body2">No data.</Typography>
              )}
            </Box>
          )}
        </Box>
      </Popover>
    </>
  );
}
