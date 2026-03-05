"use client";

import toast, { Toaster } from 'react-hot-toast';
import { getUserId } from '@/app/utils/auth';
import { useState } from 'react'
import { createPin } from "@/app/actions/pinActions";
import { useRouter } from "next/navigation";

export default function PinPage() {

  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImagePreview(URL.createObjectURL(file));
    }
  };
  const [formData, setFormData] = useState(
    { title: "", link: "", tags: "", userId: "", description: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const isFormValid = formData.link.startsWith("https://") &&
    formData.title.trim().length >= 5;

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    setLoading(true);
    e.preventDefault();

    // const currentUserId = getUserId()
    // console.log("RECEIVING USER ID:", currentUserId);
    const dataToSend = new FormData();
    dataToSend.append("title", formData.title);
    dataToSend.append("link", formData.link);
    dataToSend.append("description", formData.description);
    dataToSend.append("userId", getUserId());

    const tagss = formData.tags
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag !== "");

    tagss.forEach(value => {
      dataToSend.append("tags", value);
    });

    const fileInput = document.getElementById('pin-upload') as HTMLInputElement;
    if (fileInput?.files?.[0]) {
      dataToSend.append("image", fileInput.files[0]);
    }

    try {
      const response = await createPin(dataToSend);

      if (response.success) {
        setFormData({ title: "", link: "", tags: "", userId: "", description: "" });
        setImagePreview(null);
        if (fileInput) fileInput.value = "";

        toast.success("Pin saved!");

        // router.push("/"); // check later
        router.refresh();
      }
      else {
        toast.error("Error: " + response.error);
      }
    }
    catch (err) {
      toast.error("Error: " + err);
    }
    finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen justify-center items-center bg-white">
      <Toaster />
      <div className="flex items-center justify-center w-full" style={{ minHeight: '80vh' }}>
        <div className="flex bg-white rounded-2xl shadow-lg p-10 gap-10 max-w-3xl w-full justify-center items-center">
          <label htmlFor="pin-upload"
            className="flex flex-col items-center justify-center w-1/2 min-h-[400px] bg-gray-100 rounded-2xl shadow overflow-hidden">

            {imagePreview ?
              (<img src={imagePreview} alt="Preview" className="w-full h-full object-cover " />)
              :
              (<span>Drag and Drop</span>)
            }

            <input
              id="pin-upload"
              name="image"
              type="file"
              onChange={handleImageChange}
              className="sr-only" />
          </label>
        </div>
        <form className="flex-1 flex flex-col p-10 gap-10">
          <h1 className="text-center">Upload pin</h1>

          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <label htmlFor="pin-title">title</label>
              <input name='title' value={formData.title} onChange={handleChange}
                id="pin-title" type="text" placeholder="give your pin a good title! (min. 5 characters)"
                className="border p-3 rounded-lg" />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="pin-Link">Link</label>
              <input name='link' id="pin-Link" value={formData.link} onChange={handleChange}
                type="text" placeholder="add a link, e.g, 'htts://example.com'"
                className="border p-3 rounded-lg" />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="pin-Tags">Tags</label>
              <input name='tags' id="pin-Tags" value={formData.tags} onChange={handleChange}
                type="text" placeholder="add tags, e.g, cat, travel, nature (comma-separated)"
                className="border p-3 rounded-lg" />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="pin-Description">Description</label>
              <input name='description' id="pin-sescription" value={formData.description} onChange={handleChange}
                type="text" placeholder="Tell everyone what your Pin is about..."
                className="border p-3 rounded-lg" />
            </div>
          </div>
          <div className="flex justify-end gap-4">
            <button type="button"
              onClick={() => setFormData(
                { title: "", link: "", tags: "", userId: "", description: "" })}
              className="px-6 py-2 bg-gray-100 font-bold">
              Cancel
            </button>
            <button disabled={!isFormValid} type="button" onClick={handleSubmit}
              className={`px-6 py-2 font-bold rounded-lg transition-colors 
              ${isFormValid ?
                  "bg-red-600 text-white cursor-pointer hover:bg-red-700" :
                  "bg-gray-300 text-gray-500 cursor-not-allowed"}`}>
              {loading ? "Saving ..." : "Save pin"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}