// client/utils/didIntegration.ts
// Handles generation and display of lip-synced doctor avatar videos using D-ID API

/**
 * Generate a D-ID video for the doctor's spoken response.
 * @param text - Doctor's response text
 * @param apiKey - D-ID API key (from .env.local as VITE_DID_API_KEY)
 * @param imageUrl - URL of static doctor image
 * @returns video URL if successful, null otherwise
 */
export async function generateDoctorResponseVideo(
  text: string,
  apiKey: string,
  imageUrl: string
): Promise<string | null> {
  try {
    const response = await fetch("https://api.d-id.com/talks", {
      method: "POST",
      headers: {
        Authorization: `Basic ${btoa(apiKey + ":")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        script: {
          type: "text",
          input: text,
          provider: { type: "microsoft", voice_id: "en-US-JennyNeural" },
        },
        config: { result_format: "mp4" },
        source_url: imageUrl,
      }),
    });

    if (!response.ok) {
      console.error("❌ Failed to create D-ID talk:", await response.text());
      return null;
    }

    const data = await response.json();
    const talkId = data.id;

    let videoUrl: string | null = null;
    for (let i = 0; i < 20; i++) {
      await new Promise((r) => setTimeout(r, 3000));
      const statusRes = await fetch(`https://api.d-id.com/talks/${talkId}`, {
        headers: { Authorization: `Basic ${btoa(apiKey + ":")}` },
      });
      const statusData = await statusRes.json();

      if (statusData.result_url) {
        videoUrl = statusData.result_url;
        break;
      }
    }

    if (!videoUrl) {
      console.error("⏳ Video generation timed out or failed.");
      return null;
    }

    return videoUrl;
  } catch (err) {
    console.error("⚠️ Error during D-ID video generation:", err);
    return null;
  }
}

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
