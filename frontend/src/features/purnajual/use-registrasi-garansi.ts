"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ambilBarangRegistrasi, daftarkanUnitGaransi } from "./purnajual.api";

export function useRegistrasiGaransi() {
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [item, setItem] = useState("");
  const [serial, setSerial] = useState("");
  const [startsAt, setStartsAt] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [days, setDays] = useState(365);
  const [error, setError] = useState("");
  const options = useQuery({
    queryKey: ["purnajual", "registrasi"],
    enabled: open,
    queryFn: ambilBarangRegistrasi,
    retry: false,
  });
  const mutation = useMutation({
    mutationFn: () =>
      daftarkanUnitGaransi({
        orderItemId: item,
        serialNumber: serial,
        startsAt,
        durationDays: days,
      }),
    onSuccess: async () => {
      setSerial("");
      setError("");
      await client.invalidateQueries({ queryKey: ["purnajual"] });
      setOpen(false);
    },
    onError: (e: Error) => setError(e.message),
  });
  return {
    open,
    setOpen,
    item,
    setItem,
    serial,
    setSerial,
    startsAt,
    setStartsAt,
    days,
    setDays,
    error,
    options,
    mutation,
  };
}
