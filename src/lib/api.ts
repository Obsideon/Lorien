const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("lorien_token");
  const headers: Record<string,string> = {};
  if (!(options.body instanceof FormData)) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = "Bearer " + token;
  const response = await fetch(BASE + path, {
    ...options,
    headers: { ...headers, ...(options.headers as Record<string,string>|undefined) },
  });
  if (!response.ok) {
    let detail = "Request failed";
    try {
      const data = await response.json() as { detail?: string };
      if (data.detail) detail = data.detail;
    } catch {}
    throw new Error(detail);
  }
  return response.json() as Promise<T>;
}

export const api = {
  register: (x:{email:string;password:string;full_name:string}) =>
    request<unknown>("/auth/register",{method:"POST",body:JSON.stringify(x)}),
  login: (x:{email:string;password:string}) =>
    request<unknown>("/auth/login",{method:"POST",body:JSON.stringify(x)}),
  me: () => request<unknown>("/auth/me"),
  docs: () => request<unknown[]>("/documents"),
  upload: (file:File) => {
    const form = new FormData();
    form.append("file",file);
    return request<unknown>("/documents",{method:"POST",body:form});
  },
  doc: (id:number) => request<unknown>("/documents/" + id),
  chat: (message:string,document_id?:number) =>
    request<{answer:string}>("/chat",{method:"POST",body:JSON.stringify({message,document_id})}),
  tts: (text:string) => fetch(BASE+"/tts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text})}),
};
