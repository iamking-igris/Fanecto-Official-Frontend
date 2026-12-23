import { useEffect, useState } from "react";
import { Landmark } from "lucide-react";
import { api } from "@/api/client";
import { isApiError } from "@/api/errors";
import { useCurrentFanectoUser } from "@/lib/fanecto/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatNaira } from "@/lib/fanecto/format";
import { CopyIdButton, PersonChip } from "@/components/fanecto/admin-record-card";
import { humanizeKind, humanizeRole, humanizeStatus } from "@/lib/fanecto/admin-display";
import { mapAdminUserCard, type AdminUserCard } from "@/api/services/admin";

const base = "/api/v1/payouts";
type Account = { bank: string; last4: string; name: string; version: string };
type Person = { uid: string; profile: string; role: string; mismatch: boolean; account: Account | null };
type Item = { payment: string; amount: number; kind: string; people: Person[]; commission?: number | null; title?: string; subtitle?: string | null; payer?: AdminUserCard | null };
type RecordRow = { reference: string; payment: string; amount: number; status: string; kind: string; last4: string; created: string; title?: string; recipient?: AdminUserCard | null };
type RefundRow = { id: string; payment: string; reference?: string; amount: number; status: string; reason?: string; title?: string; subtitle?: string | null; payer?: AdminUserCard | null };
type Data = { mode?: "test" | "live"; account?: Account | null; items?: Item[]; history: RecordRow[]; refunds?: RefundRow[] };
type Bank = { name: string; code: string };
type Match = { name: string; bank: string; proof: string };
function errorText(e: unknown, stage?: "settings" | "banks" | "resolve" | "save") {
  if (isApiError(e)) {
    if (e.status === 429) return "Too many verification attempts. Wait a few minutes, then try again.";
    if (stage === "resolve" || stage === "save") {
      // Interpret only our backend's fixed diagnostic identifiers.
      const detail = (e.raw as { detail?: { code?: unknown } } | null)?.detail;
      const code = detail && typeof detail === "object" ? detail.code : undefined;
      if (code === "payout_resolve_timeout") return "Paystack took too long to verify the account, even after retrying. Try again shortly.";
      if (code === "payout_resolve_upstream") return "Paystack's bank verification service returned a temporary error. Try again shortly.";
      if (code === "payout_resolve_network") return "Fanecto could not reach Paystack account verification. Try again shortly.";
      if (code === "payout_resolve_response") return "Paystack did not return a valid verified account name. No account was saved. Try again shortly.";
      if (e.status === 504) return "Account verification timed out. Try again shortly.";
    }
    if (e.status === 503 && stage) return "Payout setup is unavailable. Contact Fanecto support to check the Paystack configuration.";
    if (e.status === 502 && stage === "banks") return "Paystack could not load the bank list. Try again shortly.";
    if (e.status === 502 && stage === "resolve") return "Paystack account verification is unavailable. Try again shortly.";
    if (e.status === 502 && stage === "save") return "Paystack could not complete payout setup. Check the account and retry shortly.";
    if (e.status === 409 && stage === "save") return "Account verification expired or the details did not match. Verify the account again.";
  }
  return e instanceof Error ? e.message : "Please try again.";
}

export function useSandboxAccount() {
  const user = useCurrentFanectoUser();
  const [saved, setSaved] = useState<string>();
  useEffect(() => {
    let active = true;
    const refresh = () => {
      if (user?.role === "inspector") {
        void api.get<Data>(base + "/me", { timeoutMs: 30_000 }).then(data => {
          if (active) setSaved(data.account ? user.id : undefined);
        }).catch(() => {});
      }
    };
    refresh();
    window.addEventListener("fanecto:payout-account-update", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.removeEventListener("fanecto:payout-account-update", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [user?.id, user?.role]);
  return !!user && saved === user.id;
}

export function PayoutSettings({ section = "all" }: { section?: "all" | "payouts" | "refunds" } = {}) {
  const user = useCurrentFanectoUser();
  if (!user || !["landlord", "inspector", "agent", "admin"].includes(user.role)) return null;
  return <Panel key={user.id} admin={user.role === "admin"} section={user.role === "admin" ? section : "all"} />;
}

function Panel({ admin, section }: { admin: boolean; section: "all" | "payouts" | "refunds" }) {
  const [data, setData] = useState<Data>();
  const [refresh, reload] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, edit] = useState(false);
  useEffect(() => {
    let active = true;
    void api.get<Data>(base + (admin ? "/review" : "/me"), { timeoutMs: 30_000 }).then(result => {
      if (active) setData(result);
    }).catch(e => { if (active) setError(errorText(e, "settings")); });
    return () => { active = false; };
  }, [admin, refresh]);
  async function action(path: string, body?: unknown) {
    setBusy(true); setError("");
    try {
      const result = await api.post<{ requires_otp?: boolean }>(base + path, body);
      if (result?.requires_otp) setError("Approve the transfer OTP in Paystack, then verify here.");
    }
    catch (e) { setError(errorText(e)); }
    finally { setBusy(false); reload(x => x + 1); }
  }
  return <section className="space-y-4 rounded-2xl border bg-card p-4 text-card-foreground sm:p-6">
    <div className="flex items-center gap-3"><Landmark className="size-5 text-primary" />
      <h2 className="font-semibold">{admin ? (section === "refunds" ? "Refund approvals" : "Payout approvals") : "Payout account"}</h2>
      <Button type="button" variant="ghost" size="sm" className="ml-auto" onClick={() => {setError(""); reload(x => x+1);}}>Refresh</Button>
    </div>
    {data && <p className="text-sm text-muted-foreground">{data.mode === "live" ? "Live payouts · Admin approval and verified accounts required." : "Paystack test mode. No real money moves."}</p>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {!data && !error && <p role="status">Loading payout details…</p>}
    {data && !admin && (data.account && !editing ?
      <div className="rounded-xl bg-secondary/60 p-4">
        <strong>{data.account.name}</strong>
        <p>{data.account.bank} · ••••••{data.account.last4}</p>
        <Button type="button" className="mt-3" variant="outline" onClick={() => edit(true)}>Change account</Button>
      </div> : <Setup live={data.mode === "live"} existing={!!data.account} cancel={() => edit(false)} saved={account => {
        setData({...data, account}); edit(false); setError("");
        window.dispatchEvent(new Event("fanecto:payout-account-update"));
      }} />)}
    {admin && section !== "refunds" && data?.items?.map(item => <Review key={item.payment + item.people.map(x=>x.account?.version).join()} item={item} live={data.mode === "live"} busy={busy} action={action} />)}
    {admin && section !== "refunds" && data && !data.items?.length && <p>No eligible payments awaiting approval.</p>}
    {admin && section !== "payouts" && !!data?.refunds?.length && <div className="space-y-3 border-t pt-3"><h3 className="font-medium">Refund requests</h3>
      {data.refunds.map(r => <div key={r.id} className="rounded-xl border p-3 text-sm space-y-2"><div className="flex items-start justify-between gap-2"><strong>{r.title || `${formatNaira(r.amount)} refund`}</strong><CopyIdButton id={r.id} tone="default" /></div><p>{humanizeStatus(r.status)}{r.subtitle ? ` · ${r.subtitle}` : ""}{r.reason ? ` · ${humanizeStatus(r.reason)}` : ""}</p>
        {mapAdminUserCard(r.payer) ? <PersonChip person={mapAdminUserCard(r.payer)!} tone="default" /> : null}
        {r.status === "initiated" ? <Button disabled={busy} onClick={() => {
          if (data.mode !== "live" || window.confirm("Submit this real refund?")) void action("/refunds/"+r.id+"/send");
        }}>Submit refund</Button> : <Button disabled={busy} variant="outline" onClick={() => void action("/refunds/"+r.id+"/verify")}>Verify refund</Button>}
      </div>)}
    </div>}
    {admin && section === "refunds" && data && !data.refunds?.length && <p>No refunds awaiting approval.</p>}
    {data && section !== "refunds" && <h3 className="font-medium">Payout history</h3>}
    {data && section !== "refunds" && !data.history.length && <p className="text-sm text-muted-foreground">Approved payouts will appear here.</p>}
    {section !== "refunds" && data?.history.map(row => <div className="space-y-1 border-t pt-3 text-sm" key={row.reference}>
      <div className="flex items-start justify-between gap-2"><strong>{row.title || `${formatNaira(row.amount)} · ${humanizeStatus(row.status)}`}</strong></div>
      <p>{humanizeKind(row.kind)} · {humanizeStatus(row.status)} · ••••{row.last4} · {new Date(row.created).toLocaleDateString()}</p>
      {mapAdminUserCard(row.recipient) ? <PersonChip person={mapAdminUserCard(row.recipient)!} tone="default" /> : null}
      {admin && row.status === "approved" && <Button disabled={busy} onClick={() => {
        if (data.mode !== "live" || window.confirm("Send this real bank transfer of " + formatNaira(row.amount) + "?")) void action("/send/"+row.reference);
      }}>{data.mode === "live" ? "Send live transfer" : "Send test transfer"}</Button>}
      {admin && ["processing","success"].includes(row.status) && <Button disabled={busy} variant="outline" onClick={() => void action("/verify/"+row.reference)}>Verify transfer</Button>}
    </div>)}
  </section>;
}

function Setup({ live, existing, saved, cancel }: { live: boolean; existing: boolean; saved: (a:Account)=>void; cancel:()=>void }) {
  const [banks, setBanks] = useState<Bank[]>([]);
  const [bank, setBank] = useState("");
  const [number, setNumber] = useState("");
  const [match, setMatch] = useState<Match>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    void api.get<Bank[]>(base+"/banks", { timeoutMs: 45_000 }).then(rows => { if(active) setBanks(rows); })
      .catch(e => { if(active) setError(errorText(e, "banks")); });
    return () => { active = false; };
  }, [retry]);
  useEffect(() => {
    let active = true;
    if (!bank || number.length !== 10) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void api.post<Match>(base+"/resolve",{bank,number},{timeoutMs: 55_000, signal: controller.signal}).then(result => {if(active) setMatch(result);})
        .catch(e => {if(active) setError(errorText(e, "resolve"));});
    }, 400);
    return () => {active=false; clearTimeout(timer); controller.abort();};
  }, [bank, number, retry]);
  function reset() { setMatch(undefined); setError(""); }
  return <form className="space-y-4" onSubmit={async e => {
    e.preventDefault();
    if (!match || busy) return;
    const target = e.currentTarget;
    const form = new FormData(target);
    setBusy(true); setError("");
    try {
      saved(await api.put<Account>(base+"/account", {bank,number,proof:match.proof,password:form.get("password"),consent:form.has("consent")}, { timeoutMs: 75_000 }));
    } catch(e) {
      setError(isApiError(e) && e.kind === "timeout" ? "Saving took too long. Refresh payout details to check whether the account was saved before retrying." : errorText(e, "save"));
      // An expired/mismatched verification must be repeated. A wrong password
      // or temporary server failure should not erase the verified account name.
      if (isApiError(e) && e.status === 409) setMatch(undefined);
      const password = target.elements.namedItem("password");
      if (password instanceof HTMLInputElement) password.value = "";
    }
    finally {setBusy(false);}
  }}>
    {!live && <p className="rounded-xl bg-secondary/50 p-3 text-xs text-muted-foreground">For Paystack test payouts, select Zenith Bank and enter 1000000001. Test verification does not confirm a real bank account.</p>}
    <label className="block text-sm">Bank
      <select required disabled={busy} className="mt-1 block h-11 w-full rounded-xl border bg-background px-3" value={bank}
        onChange={e=>{reset();setBank(e.target.value);}}>
        <option value="">Select your bank</option>
        {banks.map(b=><option key={b.code} value={b.code}>{b.name}</option>)}
      </select>
    </label>
    <label className="block text-sm">Account number
      <Input className="mt-1" autoComplete="off" inputMode="numeric" disabled={busy} maxLength={10} value={number}
        onChange={e=>{reset();setNumber(e.target.value.replace(/\D/g,""));}} placeholder="10 digits" />
    </label>
    {error ? <div role="alert" className="text-sm text-destructive">{error} {!match && <button type="button" className="underline" onClick={()=>{reset();setRetry(x=>x+1);}}>Retry</button>}</div>
      : bank && number.length===10 && !match && <p role="status">Checking account name…</p>}
    {match && <>
      <div role="status" className="rounded-xl bg-secondary p-4"><p className="text-xs">Name returned by Paystack</p><strong>{match.name}</strong><p>{match.bank} · {number}</p></div>
      <label className="flex items-start gap-2 text-sm"><input name="consent" type="checkbox" required />I confirm this destination and consent to saving it for {live ? "live" : "test"} payouts.</label>
      <Input aria-label="Current Fanecto password" name="password" type="password" autoComplete="current-password" required placeholder="Current Fanecto password" />
      <Button disabled={busy} type="submit">{busy ? "Saving…" : "Confirm payout account"}</Button>
    </>}
    {existing && <Button type="button" disabled={busy} variant="ghost" onClick={cancel}>Cancel</Button>}
  </form>;
}

function Review({item,live,busy,action}:{item:Item;live:boolean;busy:boolean;action:(path:string,body:unknown)=>Promise<void>}) {
  const [fee,setFee]=useState(item.commission == null ? "" : String(item.commission));
  const shared=item.people.length===2;
  return <form className="space-y-3 rounded-xl border p-3 text-sm" onSubmit={e=>{
    e.preventDefault();
    void action("/review/"+item.payment,{versions:item.people.map(p=>p.account?.version),commission:shared?Number(fee):null,reviewed:true});
  }}>
    <div className="flex items-start justify-between gap-2">
      <div>
        <strong>{item.title || `${humanizeKind(item.kind)} · ${formatNaira(item.amount)}`}</strong>
        {item.subtitle ? <p className="text-muted-foreground">{item.subtitle}</p> : null}
      </div>
      <CopyIdButton id={item.payment} tone="default" />
    </div>
    {mapAdminUserCard(item.payer) ? <PersonChip person={mapAdminUserCard(item.payer)!} label="Payer" tone="default" /> : null}
    {item.people.map(p=><div key={p.uid}><p>{humanizeRole(p.role)} · {p.profile}</p>
      {p.account ? <p>{p.account.name} · {p.account.bank} · ••••{p.account.last4}</p> : <p>No payout account</p>}
      {p.mismatch && <p className="text-destructive">Names differ. Check authorization before approval.</p>}
    </div>)}
    {shared && <label className="block">Agreed agent commission (₦)<Input type="number" min={0} max={item.amount-1} step={1} required readOnly={item.commission != null} value={fee} onChange={e=>setFee(e.target.value)}/>
      {fee && <span>Landlord receives {formatNaira(item.amount-Number(fee))}</span>}</label>}
    <label className="block"><input type="checkbox" required /> I checked the job, entitlement, bank names and any commission.</label>
    <Button type="submit" disabled={busy||item.people.some(p=>!p.account)}>{live ? "Approve live payout" : "Approve test payout"}</Button>
  </form>;
}

