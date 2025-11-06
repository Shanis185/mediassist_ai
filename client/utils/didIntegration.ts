// client/utils/didIntegration.ts
// Only handles displaying the D-ID video (NO API key, NO D-ID fetch on frontend)

/**
 * Display the D-ID video with smooth fade-in and sync with static image
 * @param videoUrl - URL of generated video
 */
export function displayDoctorVideo(videoUrl: string): void {
  const videoElement = document.getElementById("doctorAvatarVideo") as HTMLVideoElement;
  const doctorImage = document.getElementById("doctorStaticImage") as HTMLImageElement;

  if (!videoElement) {
    console.warn("⚠️ Video element not found in DOM.");
    return;
  }

  // Fade out the static image
  if (doctorImage) doctorImage.classList.add("fade-out");

  // Set video source and apply fade-in class
  videoElement.src = videoUrl;
  videoElement.classList.remove("hidden");
  videoElement.classList.add("fade-in");

  // Play the video
  videoElement.play().catch((err) => console.error("❌ Video play failed:", err));

  // When video ends, hide it and fade back in the static image
  videoElement.onended = () => {
    videoElement.classList.add("hidden");
    videoElement.classList.remove("fade-in");
    if (doctorImage) doctorImage.classList.remove("fade-out");
  };
}
