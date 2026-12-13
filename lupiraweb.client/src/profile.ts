import { cache } from "react";
import { getMyInfo } from "@/src/api/lupiraWebServerApi";
import type { MyInfo } from "@/src/api/models";
import { loadOr } from "@/src/load";

export const loadProfile = cache(() =>
  loadOr<MyInfo | null>("Profile", async () => {
    const res = await getMyInfo();
    return res.status === 200 ? res.data : null;
  }, null)
);

export const telHref = (phone: string) => `tel:${phone.replaceAll(" ", "")}`;
