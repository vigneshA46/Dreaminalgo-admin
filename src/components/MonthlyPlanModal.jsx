import { useEffect, useState } from "react";
import { Modal, Button, TextInput, NumberInput, Group, Text, Stack, Alert, SimpleGrid } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { apiRequest } from "./utils/api";

/* Monthly plan of one user: from date, to date, and the maximum multiplier of each daily deployment.
   3 boxes (5, 3, 6) = 3 deployments a day, one up to 5X, one up to 3X, one up to 6X. Strategies are not named. */

const MAX_DAILY = 20;

const MonthlyPlanModal = ({ opened, onClose, user, onSaved }) => {
  const [loading, setLoading] = useState(false);
  const [hasPlan, setHasPlan] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [caps, setCaps] = useState([1]);
  const [note, setNote] = useState("");
  const [usage, setUsage] = useState(null);

  useEffect(() => {
    if (!opened || !user) return;
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const res = await apiRequest("GET", `/api/subscription/user/${user.id}`);
        if (cancelled) return;
        if (res.plan) {
          setHasPlan(true);
          setStartDate(res.plan.start_date);
          setEndDate(res.plan.end_date);
          setCaps(res.plan.multiplier_caps);
          setNote(res.plan.note || "");
          setUsage(res);
        } else {
          setHasPlan(false);
          setStartDate("");
          setEndDate("");
          setCaps([1]);
          setNote("");
          setUsage(null);
        }
      } catch (err) {
        notifications.show({ title: "Failed to load plan", message: err.message || "Try again", color: "red" });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [opened, user]);

  const setCount = (n) => {
    const count = Math.max(1, Math.min(MAX_DAILY, Number(n) || 1));
    setCaps((prev) => Array.from({ length: count }, (_, i) => prev[i] ?? prev[prev.length - 1] ?? 1));
  };

  const setCap = (i, v) => setCaps((prev) => prev.map((c, idx) => (idx === i ? v : c)));

  const save = async () => {
    const cleaned = caps.map((c) => Number(c));
    if (!startDate || !endDate) {
      notifications.show({ title: "Dates required", message: "Choose the from and to dates", color: "red" });
      return;
    }
    if (cleaned.some((c) => !Number.isInteger(c) || c < 1 || c > 50)) {
      notifications.show({ title: "Invalid multiplier", message: "Every multiplier must be from 1 to 50", color: "red" });
      return;
    }
    try {
      setLoading(true);
      const res = await apiRequest("PUT", `/api/subscription/user/${user.id}`, {
        start_date: startDate,
        end_date: endDate,
        multiplier_caps: cleaned,
        note: note || null,
      });
      notifications.show({ title: "Monthly plan saved", message: user.fullname || user.email, color: "green" });
      onSaved?.(user.id, res.plan);
      onClose();
    } catch (err) {
      notifications.show({ title: "Could not save", message: err.response?.data?.message || err.message || "Try again", color: "red" });
    } finally {
      setLoading(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Remove the monthly plan of ${user.fullname || user.email}?`)) return;
    try {
      setLoading(true);
      await apiRequest("DELETE", `/api/subscription/user/${user.id}`);
      notifications.show({ title: "Monthly plan removed", message: user.fullname || user.email, color: "green" });
      onSaved?.(user.id, null);
      onClose();
    } catch (err) {
      notifications.show({ title: "Could not remove", message: err.response?.data?.message || err.message || "Try again", color: "red" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal opened={opened} onClose={onClose} title={`Monthly plan - ${user?.fullname || user?.email || ""}`} centered>
      <Stack gap="sm">
        <SimpleGrid cols={2}>
          <TextInput type="date" label="From date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          <TextInput type="date" label="Expiry date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </SimpleGrid>

        <NumberInput label="Deployments per day" min={1} max={MAX_DAILY} allowDecimal={false} value={caps.length} onChange={setCount} />

        <div>
          <Text size="sm" fw={500} mb={4}>Maximum multiplier of each deployment</Text>
          <SimpleGrid cols={3}>
            {caps.map((cap, i) => (
              <NumberInput key={i} label={`Deployment ${i + 1}`} suffix="X" min={1} max={50} allowDecimal={false} value={cap} onChange={(v) => setCap(i, v)} />
            ))}
          </SimpleGrid>
        </div>

        <TextInput label="Note" placeholder="Optional" value={note} onChange={(e) => setNote(e.target.value)} />

        {hasPlan && usage && (
          <Alert color="blue" variant="light">
            Today: {usage.usedToday} of {usage.dailyLimit} deployments used
            {usage.slots.filter((s) => s.used).length > 0 && (
              <> ({usage.slots.filter((s) => s.used).map((s) => `#${s.index + 1} ${s.cap}X used for ${s.multiplier}X`).join(", ")})</>
            )}
            . A change applies immediately; a slot already used today cannot be lowered.
          </Alert>
        )}

        <Group justify="space-between" mt="xs">
          {hasPlan ? <Button variant="subtle" color="red" onClick={remove} disabled={loading}>Remove plan</Button> : <span />}
          <Button onClick={save} loading={loading} style={{ backgroundColor: "black" }}>
            {hasPlan ? "Update plan" : "Create plan"}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
};

export default MonthlyPlanModal;
