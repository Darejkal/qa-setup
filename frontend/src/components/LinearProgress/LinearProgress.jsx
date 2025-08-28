import React from "react";
import { useSelector } from "react-redux";
import { useTheme } from "@mui/material/styles";
import Backdrop from "@mui/material/Backdrop";
import Box from "@mui/material/Box";
import LinearProgress from "@mui/material/LinearProgress";

// selectors
import { isLoadingSelector } from "stores/selectors/app.selector";

export default function DefaultPage() {
  const theme = useTheme();
  const isLoading = useSelector(isLoadingSelector);

  return (
    <Backdrop
      open={isLoading}
      sx={{
        zIndex: theme.zIndex.drawer + 1,
        color: "#fff",
      }}
    >
      <Box
        sx={{
          width: "20%",
          backgroundColor: theme.palette.primary.light,
          padding: "8px 16px",
          "& span": {
            display: "block",
          },
          "& > * + *": {
            marginTop: theme.spacing(1),
          },
        }}
      >
        <span>Loading...</span>
        <LinearProgress />
      </Box>
    </Backdrop>
  );
}
