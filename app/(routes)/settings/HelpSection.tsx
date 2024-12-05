import React, { useState } from "react";
import Image from "next/image"; // Import the Image component
import { addDoc, collection, Timestamp, getFirestore } from "firebase/firestore"; // Firestore functions
import emailjs from "emailjs-com";

export const HelpSection = () => {
  const [feedback, setFeedback] = useState("");
  const [sendMethod, setSendMethod] = useState<"firestore" | "emailjs">("firestore"); // Choose sending method

  const firestore = getFirestore();

  const handleFirestoreSubmit = async () => {
    if (!feedback.trim()) {
      alert("Please enter your feedback.");
      return;
    }

    try {
      await addDoc(collection(firestore, "faqFeedback"), {
        feedback,
        timestamp: Timestamp.now(),
      });

      alert("Thank you for your feedback! It has been saved to Firestore.");
      setFeedback(""); // Reset input
    } catch (error) {
      console.error("Error submitting feedback to Firestore: ", error);
      alert("Failed to submit feedback. Please try again.");
    }
  };

  const handleEmailSubmit = () => {
    if (!feedback.trim()) {
      alert("Please enter your feedback.");
      return;
    }

    emailjs
      .send(
        "service_h750nv6",
        "template_vh0udak",
        {
          from_name: "User",
          message: feedback,
          to_name: "EventHub",
        },
        "IEej5j-Bxu4chfoAF"
      )
      .then(
        (response) => {
          console.log("SUCCESS!", response.status, response.text);
          alert("Thank you for your feedback! It has been sent via EmailJS.");
          setFeedback(""); // Reset input
        },
        (error) => {
          console.error("Error submitting feedback via EmailJS: ", error);
          alert("Failed to send feedback via Email. Please try again.");
        }
      );
  };

  const handleSubmit = () => {
    if (sendMethod === "firestore") {
      handleFirestoreSubmit();
    } else if (sendMethod === "emailjs") {
      handleEmailSubmit();
    }
  };

  return (
    <div className="bg-gray-200 dark:bg-gray-800 p-6 rounded-lg shadow-lg flex items-center justify-between">
      <div className="w-1/2 pr-4">
        <h3 className="text-left text-5xl font-bold mb-4">Have a Question?</h3>
        <p>For assistance or recommendations, send us your feedback or email us!</p>

        <textarea
          className="w-full p-4 mt-4 border border-gray-300 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={4}
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Write your feedback here..."
        />

        <div className="mt-4">
          <label className="block mb-2 font-semibold">Choose a submission method:</label>
          <div className="flex items-center space-x-4">
            <label className="flex items-center">
              <input
                type="radio"
                name="sendMethod"
                value="firestore"
                checked={sendMethod === "firestore"}
                onChange={() => setSendMethod("firestore")}
                className="form-radio"
              />
              <span className="ml-2">Save to Firestore</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="sendMethod"
                value="emailjs"
                checked={sendMethod === "emailjs"}
                onChange={() => setSendMethod("emailjs")}
                className="form-radio"
              />
              <span className="ml-2">Send via Email</span>
            </label>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Submit Feedback
        </button>

        <div className="mt-6">
          <h5 className="text-lg font-semibold">Need more help?</h5>
          <p>
            Reach us by email at{" "}
            <a href="mailto:cit.official.eventhub.com" className="text-blue-600 hover:underline">
              cit.official.eventhub@gmail.com
            </a>{" "}
            or call us at <span className="text-blue-600">+63-969-220-0699</span>.
          </p>
        </div>
      </div>
      <div className="w-1/2 pl-4">
        <Image
          src="/logodark.svg"
          alt="Logo"
          width={500} // Adjust width and height to your needs
          height={300}
          className="rounded-lg"
        />
      </div>
    </div>
  );
};
