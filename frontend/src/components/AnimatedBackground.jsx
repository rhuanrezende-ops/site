export default function AnimatedBackground() {
  return (
    <div 
      className="fixed inset-0 -z-10 overflow-hidden" 
      aria-hidden="true"
    >
      {/* Base deep layer */}
      <div className="absolute inset-0 bg-[#080A0F]" />
      
      {/* Video background */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260508_064209_0cb7d815-ff61-4caa-a6d5-bbff145ab272.mp4" type="video/mp4" />
      </video>
      
      {/* Subtle overlay for text contrast */}
      <div className="absolute inset-0 bg-[#080A0F]/20" />
    </div>
  );
}