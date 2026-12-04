import { createContext, useCallback, useContext, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from "@mui/material";

export interface ReasonRequest {
  title: string;
  /** Prefilled, so a routine change is one click */
  defaultReason: string;
  confirmLabel?: string;
  danger?: boolean;
}

/** Resolves with the reason, or null if the admin cancels */
type AskReason = (request: ReasonRequest) => Promise<string | null>;

const ReasonContext = createContext<AskReason>(async (r) => r.defaultReason);

/**
 * Every template write needs a `reason` for the backend audit log.
 * Used for the quick actions on the list; the form has its own reason field.
 */
export function ReasonProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<ReasonRequest | null>(null);
  const [reason, setReason] = useState("");
  const resolver = useRef<((value: string | null) => void) | null>(null);

  const ask: AskReason = useCallback((r) => {
    resolver.current?.(null);
    setReason(r.defaultReason);
    setRequest(r);
    return new Promise((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const finish = (value: string | null) => {
    resolver.current?.(value);
    resolver.current = null;
    setRequest(null);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (reason.trim()) finish(reason.trim());
  };

  return (
    <ReasonContext.Provider value={ask}>
      {children}
      <Dialog open={!!request} onClose={() => finish(null)} maxWidth="xs" fullWidth>
        <form onSubmit={submit}>
          <DialogTitle sx={{ fontWeight: 600 }}>{request?.title}</DialogTitle>
          <DialogContent>
            <Typography sx={{ fontSize: 13.5, color: "text.secondary", mb: 2 }}>
              Add a short reason. It is kept in the audit log.
            </Typography>
            <TextField
              label="Reason"
              fullWidth
              multiline
              minRows={2}
              autoFocus
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              error={!reason.trim()}
              helperText={!reason.trim() ? "A reason is required." : " "}
              onFocus={(e) => e.target.select()}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) submit(e);
              }}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => finish(null)} color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained" color={request?.danger ? "error" : "primary"} disabled={!reason.trim()}>
              {request?.confirmLabel ?? "Save"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </ReasonContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useReason = () => useContext(ReasonContext);
