/** @format */
/**
 * @author Nav Pallav
 * @Refactored Nav Pallav (From .js to .tsx)
 * @description Header code for this application goes here
 */

import React, { useState, useEffect } from "react";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import "./header.scss";
import { useTranslation } from "react-i18next";
import i18next from "i18next";

export default function Header() {
  const [anchorEl, setAnchorEl] = React.useState(null);
  let isMount = true;
  const [lang, setLang] = useState<any>("en");
  const handleClick = (event: any) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
  const manageSidebarMenu = () => {
    setAnchorEl(null);
  };
  // let handleToggle = (event: SelectChangeEvent) => {
  //   setLang(event.target.value);
  //   i18next.changeLanguage(event.target.value);
  //   sessionStorage.setItem("selectedLang", event.target.value);
  // };
  useEffect(() => {
    // let langCode =
    //   sessionStorage.getItem("selectedLang") == null
    //     ? "en"
    //     : sessionStorage.getItem("selectedLang");
    // if (sessionStorage.getItem("selectedLang") != null)
    //   setLang(sessionStorage.getItem("selectedLang"));
    // langCode == "en" && isMount
    //   ? i18next.changeLanguage("en")
    //   : i18next.changeLanguage("de");
    // return () => {
    //   isMount = false;
    // };
  }, []);
  return (
    <AppBar>
      <Toolbar>
        <Typography variant="h6" component="div" className="typography">
          CIS2 - (CMP & CBC) - Micro Frontend Approach
        </Typography>
        {/* <FormControl variant="standard" className="drop-down">
          <Select
            value="en"
            displayEmpty
            inputProps={{ "aria-label": "Without label" }}
            sx={{ color: "#d6f0f9", borderBottom: 0 }}
          >
            <MenuItem value="en">English</MenuItem>
            <MenuItem value="de">Deutsch</MenuItem>
          </Select>
        </FormControl> */}
      </Toolbar>
    </AppBar>
  );
}
