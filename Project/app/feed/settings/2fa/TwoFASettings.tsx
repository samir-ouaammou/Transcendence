"use client";

import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

interface TwoFASettings {
  userId: string;
  isEnabled: boolean;
}

export default function TwoFASettings({ isEnabled }: TwoFASettings) {
  const [enabled, setEnabled] = useState(isEnabled);
  const [qr, setQr] = useState("");
  const [token, setToken] = useState("");

  const generate = async () => {
    try {
      const response = await axios.post("/api/auth/2fa/generate");
      if (response.data.success) setQr(response.data.qr);
      else toast.error(response.data.message);
    } catch (error: any) {
      console.log(error?.response?.data?.message || "Failed to generate QR");
      toast.error("Failed to generate QR");
    }
  };

  const verify = async () => {
    if (!token.trim()) return toast.error("Enter OTP");

    try {
      const response = await axios.post("/api/auth/2fa/verify", { token });
      if (response.data.success) {
        setEnabled(true);
        setQr("");
        setToken("");
        toast.success(response.data.message);
      } else {
        toast.error(response.data.message || "Invalid code");
      }
    } catch (error: any) {
      console.log(error?.response?.data?.message || "Verification failed");
      toast.error("Verification failed");
    }
  };

  const disable = async () => {
    try {
      await axios.post("/api/auth/2fa/toggle", { enable: false });
      setEnabled(false);
      toast.success("2FA Disabled");
    } catch (error: any) {
      console.log(error.response?.data || error.message);
      toast.error("Failed to disable");
    }
  };

  return (
    <div className="bg-white shadow-xl rounded p-8 w-full max-w-md flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-center">
        Two-Factor Authentication
      </h1>

      {enabled && (
        <div className="flex flex-col gap-4">
          <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded text-center text-sm">
            2FA is currently enabled on your account
          </div>

          <button
            onClick={disable}
            className="w-full bg-[#de3b40] hover:bg-[#f93d43] text-white py-2 rounded font-bold cursor-pointer"
          >
            Disable 2FA
          </button>
        </div>
      )}

      {!enabled && (
        <div className="flex flex-col gap-4">
          <button
            onClick={generate}
            className="w-full bg-black hover:bg-gray-900 text-white py-2 rounded font-bold cursor-pointer"
          >
            Enable 2FA
          </button>

          {qr && (
            <div className="flex flex-col gap-4 items-center border rounded p-4">
              <img src={qr} alt="QR Code" className="w-40 h-40" />

              <input
                type="text"
                placeholder="Enter 6-digit code"
                value={token}
                onChange={(event) => setToken(event.target.value)}
                className="border rounded p-2 w-full text-center tracking-widest"
              />

              <button
                onClick={verify}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded font-bold cursor-pointer"
              >
                Verify & Activate
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
