import React, { useState } from "react";
import { Button } from "@mantine/core";
import { IconDownload } from "@tabler/icons-react";
import { downloadBacktestPdf } from "./backtestPdf";

/** "Download PDF" of the result on screen (made in the browser, nothing is sent anywhere) */
export const PdfButton = ({ title, result, options }) => {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="light"
      size="xs"
      leftSection={<IconDownload size={14} />}
      loading={busy}
      onClick={async () => {
        setBusy(true);
        try {
          await downloadBacktestPdf({ title, result, options });
        } finally {
          setBusy(false);
        }
      }}
    >
      Download PDF
    </Button>
  );
};
