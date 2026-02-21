"use client";

import { CiMail } from "react-icons/ci";
import React, { useState } from "react";
import { forgotPasswordSchema } from "@/app/api/auth/utils/validationSchema";
import Alert from "../components/Alert";
import axios from "axios";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [clientError, setClientError] = useState("");
  const [success, setSuccess] = useState(false);
  const [louding, setlouding] = useState(false);

  const formSubmitHandeler = async (event: React.FormEvent) => {
    event.preventDefault();

    const validation = forgotPasswordSchema.safeParse({ email });
    if (!validation.success) {
      setSuccess(false);
      return setClientError(validation.error.issues[0].message);
    }

    try {
      const response = await axios.post("/api/auth/forgot-password", { email });

      if (response.data.success) {
        setClientError(response.data.message);
        setEmail("");
        setSuccess(true);
        setlouding(true);
      } else {
        setClientError(response.data.message);
        setSuccess(false);
        setlouding(false);
      }
    } catch (error: any) {
      setClientError(error?.response?.data?.message);
      console.log(error);
      setSuccess(false);
      setlouding(false);
    }
  };

  return (
    <form onSubmit={formSubmitHandeler} className="flex flex-col gap-2">
      <div className="flex flex-col mb-3">
        <label htmlFor="email" className="p-1 font-bold text-slate-700">
          Email Address
        </label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Entre your email"
          className="border border-slate-500 rounded-md px-2 py-1"
        />
      </div>

      {clientError && (
        <Alert type={success ? "success" : "error"} message={clientError} />
      )}

      <button
        type="submit"
        disabled={louding}
        className="disabled:bg-[#fd9295] disabled:cursor-not-allowed flex justify-center items-center bg-[#de3b40] hover:bg-[#f93d43] mt-4 text-white cursor-pointer rounded-lg w-full p-2 text-xl"
      >
        <>
          <CiMail className="me-1 text-2xl mr-2" /> Submit
        </>
      </button>
    </form>
  );
}
