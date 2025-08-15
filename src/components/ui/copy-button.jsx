import { Button } from "@/components/ui/button";
import { CopyIcon, CheckIcon } from "@radix-ui/react-icons";
import { useState } from "react";

export const CopyButton = ({ value }) => {
    const [hasCopied, setHasCopied] = useState(false);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(value);
        setHasCopied(true);
        setTimeout(() => setHasCopied(false), 2000);
    };

    return (
        <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={copyToClipboard}
        >
            {hasCopied ? (
                <CheckIcon className="h-4 w-4 text-green-500" />
            ) : (
                <CopyIcon className="h-4 w-4" />
            )}
            <span className="sr-only">Copy</span>
        </Button>
    );
};