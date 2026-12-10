"use client";
import { useEffect, useRef, useState } from "react";
import { getGameTasks } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

/**
 * Client (Adjust) games come back from discover with rewards 0 / goals [] — the real totals are the
 * sum of the task rewards (same as the game details page). Shared by the Select-a-Game card and the Wallet.
 */
export function sumTaskRewards(res) {
    if (!res?.success) return null;
    const list = res.data?.tasks || res.data || res.tasks || [];
    if (!Array.isArray(list)) return null;
    let coins = 0;
    let xp = 0;
    list.forEach((t) => {
        const v = Number(t.rewardValue) || 0;
        if (t.rewardType === "xp") xp += v;
        else coins += v;
    });
    return { coins, xp };
}

/**
 * @param {Array<{clientGameId?: string|null, earnings?: any, xpPoints?: any}>} items
 * @returns {Record<string, {coins:number, xp:number}>} totals by clientGameId (only filled for games that needed it)
 */
export function useClientGameTotals(items) {
    const { token: authToken } = useAuth();
    const [totals, setTotals] = useState({});
    const requestedRef = useRef(new Set());
    useEffect(() => {
        let token = authToken;
        if (!token) {
            try { token = localStorage.getItem("authToken"); } catch { token = null; }
        }
        if (!token) return;
        (items || []).forEach((item) => {
            const id = item.clientGameId;
            if (!id || Number(item.earnings) > 0 || Number(item.xpPoints) > 0) return;
            if (requestedRef.current.has(id)) return;
            requestedRef.current.add(id);
            getGameTasks(id, token)
                .then((res) => {
                    const t = sumTaskRewards(res);
                    if (t) setTotals((prev) => ({ ...prev, [id]: t }));
                })
                .catch(() => {});
        });
    }, [items, authToken]);
    return totals;
}
