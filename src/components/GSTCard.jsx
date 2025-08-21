import { useState } from "react";
import { AiOutlineCloudUpload } from "react-icons/ai";
import { useUploadFileMutation } from "../services/EntityManager/Audit/apiDoucumentUpload"; 

const GSTCard = ({ setGstNumber }) => {
  const [gstInput, setGstInput] = useState("");
  const [fileUrl, setFileUrl] = useState(null);
  const [fileName, setFileName] = useState(null);

  const [uploadFile, { isLoading, isError, error }] = useUploadFileMutation();

  const handleInputChange = (e) => {
    const value = e.target.value;
    setGstInput(value);
    setGstNumber(value);
  };

  const handleGstUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const uploadedUrl = await uploadFile({ file, amenityId: "gst-certificate" }).unwrap();
      setFileUrl(uploadedUrl);
      setFileName(file.name);
    } catch (err) {
      console.error("Upload failed:", err);
    }
  };

  return (
    <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0">
      <input
        type="text"
        placeholder="Enter GST No."
        className="border-2 shadow-md px-4 py-2 text-sm border-gray-300 rounded-md outline-none w-full md:w-80"
        value={gstInput}
        onChange={handleInputChange}
      />

      <div className="md:flex flex-col justify-center items-center mt-4 md:mt-0 md:ml-8">
        <label className="flex items-center gap-2 text-sm text-white bg-primary p-2 rounded-md cursor-pointer">
          <AiOutlineCloudUpload size="24px" />
          <span className="text-xs md:text-sm lg:text-base">Upload Certificate</span>
          <input type="file" className="hidden" onChange={handleGstUpload} />
        </label>

        {isLoading && (
          <div className="text-blue-500 text-xs mt-2">Uploading...</div>
        )}

        {fileUrl && (
          <div className="mt-2 text-center">
            <div className="text-xs md:text-sm font-semibold text-white">{fileName}</div>
            <div className="text-xs md:text-sm text-green-600 font-semibold">
              Successfully uploaded
            </div>

            {fileUrl.endsWith(".pdf") ? (
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 underline block mt-2"
              >
                View PDF
              </a>
            ) : (
              <img
                src={fileUrl}
                alt="GST Certificate Preview"
                className="mt-2 max-h-40 border rounded-md shadow"
              />
            )}
          </div>
        )}

        {isError && (
          <div className="mt-2 text-red-500 text-sm">
            {error?.data?.message || "Upload failed. Try again."}
          </div>
        )}
      </div>
    </div>
  );
};

export default GSTCard;
