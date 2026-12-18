import { NOTIFY } from "./config"

const TITLE = "Tratament acceptat!"
const MESSAGE = "Anna a apăsat pe „Accept Tratamentul”. A zis DA!"

export async function notifyAccepted(): Promise<boolean> {
  const requests: Promise<Response>[] = []

  if (NOTIFY.ntfyTopic) {
    requests.push(
      fetch("https://ntfy.sh/", {
        method: "POST",
        body: JSON.stringify({
          topic: NOTIFY.ntfyTopic,
          title: TITLE,
          message: MESSAGE,
          tags: ["tada", "christmas_tree"],
          priority: 5,
        }),
        keepalive: true,
      }),
    )
  }

  if (NOTIFY.email) {
    requests.push(
      fetch(`https://formsubmit.co/ajax/${NOTIFY.email}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: TITLE,
          _captcha: "false",
          mesaj: MESSAGE,
          ora: new Date().toLocaleString("ro-RO"),
        }),
        keepalive: true,
      }),
    )
  }

  const results = await Promise.allSettled(requests)
  return results.some((r) => r.status === "fulfilled" && r.value.ok)
}
