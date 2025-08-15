import { Button } from "@mui/material";
import React from "react";
import { BiSupport } from "react-icons/bi";
import { Link } from "react-router-dom";

export default function ButtonWithExternalLink({ link, message, className = "" }) {
    return (
        <Link to={link} target="_blank" style={{ color: 'white' }}>
            <Button className={`font-bold py-2 px-4 rounded inline-flex items-center ${className}`} style={{ color: 'white' }}>
                <BiSupport className="mr-2" />
                {message}
            </Button>
        </Link>
    );
}
