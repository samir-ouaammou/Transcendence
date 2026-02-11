"use client";

import { useState } from 'react'


export default function PinPage() {

  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) =>
  {
    if (e.target.files && e.target.files[0])
      {
        const file = e.target.files[0];
        setImagePreview(URL.createObjectURL(file));
      }
  };
  const [formData, setFormData] = useState({ title: "", link: "", tags: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({...prev,[name]: value}));
  };

  const handleSubmit = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    console.log("the data is : ", formData);
  };

  const isFormValid = formData.link.startsWith("https://") &&
  formData.tags.includes("#") &&
  formData.title.trim().length >= 5;

  return (
    <div className="flex flex-col">
      <h1 className="text-center">Upload pin</h1>
      <div className="flex bg-white h-screen">
        <div className="border border-dashed border-gray-300 flex flex-1">
          <label htmlFor="pin-upload"
            className="flex-1 flex items-center justify-center flex-col ">

            { imagePreview ? 
              (<img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />) 
              : 
              (<span>Drag and Drop</span>)
            }
            
            <input 
            id="pin-upload" 
            type="file"
            onChange={handleImageChange}
            className="sr-only"/>
          </label>
        </div>
        <form className="flex-1 flex flex-col p-10 gap-10">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <label htmlFor="pin-title">title</label>
              <input name='title' value={formData.title} onChange={handleChange}
              id="pin-title" type="text" placeholder="give your pin a good title!"
              className="border p-3 rounded-lg"/>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="pin-Link">Link</label>
              <input name='link' id="pin-Link" value={formData.link} onChange={handleChange} type="text" placeholder="give your pin a good Link!"
              className="border p-3 rounded-lg"/>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="pin-Tags">Tags</label>
              <input name='tags' id="pin-Tags" value={formData.tags} onChange={handleChange} type="text" placeholder="give your pin a good Tags!"
              className="border p-3 rounded-lg"/>
            </div>
          </div>
          <div className="flex justify-end gap-4">
            <button type="button" 
            onClick={() => setFormData({ title:"",link:"",tags:"" })}
            className="px-6 py-2 bg-gray-100 font-bold">
              Cancel
            </button>
            <button disabled={!isFormValid} type="button" onClick={handleSubmit}
            className={`px-6 py-2 font-bold rounded-lg transition-colors 
              ${isFormValid ? 
                "bg-red-600 text-white cursor-pointer hover:bg-red-700" : 
                "bg-gray-300 text-gray-500 cursor-not-allowed"}`}>
              Save pin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}