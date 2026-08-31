const normalPlaybackRate = 1
const hoverPlaybackRate = 0.6

export function setupMarquees(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>("[data-marquee]").forEach((marquee) => {
    if (marquee.dataset.marqueeInitialized) return

    const track = marquee.querySelector<HTMLElement>("[data-marquee-track]")
    if (!track) return

    marquee.dataset.marqueeInitialized = "true"

    const updatePlaybackRate = (playbackRate: number) => {
      track.getAnimations().forEach((animation) => {
        animation.updatePlaybackRate(playbackRate)
      })
    }

    marquee.addEventListener("pointerenter", () => {
      updatePlaybackRate(hoverPlaybackRate)
    })
    marquee.addEventListener("pointerleave", () => {
      updatePlaybackRate(normalPlaybackRate)
    })
  })
}
