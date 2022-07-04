import * as React from "react";
import Backdrop from '@mui/material/Backdrop';
import CircularProgress from '@mui/material/CircularProgress';
import "./Loader.scss";

export default function Loader() {
    const showLoader = true;
  
    return (
      <div>
        <Backdrop
          open={showLoader}
        >
          <CircularProgress 
          className="loader_color"
          size={80}
          thickness={3}
          />
        </Backdrop>
      </div>
    );
  }