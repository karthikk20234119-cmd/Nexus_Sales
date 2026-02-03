import { useRef, useEffect, useState } from "react";
import SignaturePad from "signature_pad";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Loader2,
  PenTool,
  Trash2,
  MapPin,
  Send,
  CheckCircle,
} from "lucide-react";

interface SignatureStepProps {
  onComplete: (
    signatureData: string,
    gpsLocation: { lat: number; lng: number } | null,
  ) => void;
  onBack: () => void;
  isSubmitting?: boolean;
}

export function SignatureStep({
  onComplete,
  onBack,
  isSubmitting,
}: SignatureStepProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const signaturePadRef = useRef<SignaturePad | null>(null);
  const [hasSignature, setHasSignature] = useState(false);
  const [gpsLocation, setGpsLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ratio = Math.max(window.devicePixelRatio || 1, 1);

      // Set canvas size
      canvas.width = canvas.offsetWidth * ratio;
      canvas.height = canvas.offsetHeight * ratio;
      canvas.getContext("2d")?.scale(ratio, ratio);

      signaturePadRef.current = new SignaturePad(canvas, {
        backgroundColor: "rgb(30, 41, 59)", // slate-800
        penColor: "rgb(255, 255, 255)",
      });

      signaturePadRef.current.addEventListener("endStroke", () => {
        setHasSignature(!signaturePadRef.current?.isEmpty());
      });
    }

    // Get GPS location on mount
    getGPSLocation();

    return () => {
      signaturePadRef.current?.off();
    };
  }, []);

  const getGPSLocation = () => {
    if (!navigator.geolocation) {
      setGpsError("Geolocation is not supported by your browser");
      return;
    }

    setIsGettingLocation(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGpsLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setIsGettingLocation(false);
      },
      (error) => {
        setGpsError(getGPSErrorMessage(error));
        setIsGettingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    );
  };

  const getGPSErrorMessage = (error: GeolocationPositionError): string => {
    switch (error.code) {
      case error.PERMISSION_DENIED:
        return "Location permission denied";
      case error.POSITION_UNAVAILABLE:
        return "Location unavailable";
      case error.TIMEOUT:
        return "Location request timed out";
      default:
        return "Unknown location error";
    }
  };

  const handleClear = () => {
    signaturePadRef.current?.clear();
    setHasSignature(false);
  };

  const handleSubmit = () => {
    if (signaturePadRef.current && !signaturePadRef.current.isEmpty()) {
      const signatureData = signaturePadRef.current.toDataURL("image/png");
      onComplete(signatureData, gpsLocation);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-slate-900/60 border-slate-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <PenTool className="w-5 h-5 text-blue-400" />
            Customer Signature
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-slate-400">
            Please have the customer sign below to confirm the order
          </p>

          {/* Signature Canvas */}
          <div className="relative border-2 border-dashed border-slate-700 rounded-lg overflow-hidden">
            <canvas
              ref={canvasRef}
              className="w-full h-48 bg-slate-800 touch-none"
              style={{ touchAction: "none" }}
            />
            {!hasSignature && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <p className="text-slate-500 text-sm">Sign here</p>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={handleClear}
              className="border-slate-700"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear Signature
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* GPS Location Card */}
      <Card className="bg-slate-900/60 border-slate-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <MapPin className="w-5 h-5 text-green-400" />
            Location Stamp
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isGettingLocation ? (
            <div className="flex items-center gap-2 text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Getting your location...</span>
            </div>
          ) : gpsLocation ? (
            <div className="flex items-center gap-2 text-green-400">
              <CheckCircle className="w-4 h-4" />
              <span>
                Location captured: {gpsLocation.lat.toFixed(6)},{" "}
                {gpsLocation.lng.toFixed(6)}
              </span>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-yellow-400 text-sm">
                {gpsError || "Location not available"}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={getGPSLocation}
                className="border-slate-700"
              >
                <MapPin className="w-4 h-4 mr-2" />
                Retry Location
              </Button>
            </div>
          )}
          <p className="text-xs text-slate-500 mt-2">
            Location is recorded for order verification purposes
          </p>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-between pt-4">
        <Button
          variant="outline"
          onClick={onBack}
          disabled={isSubmitting}
          className="border-slate-700"
        >
          Back to Review
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={!hasSignature || isSubmitting}
          className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="w-5 h-5 mr-2" />
              Submit Order
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
