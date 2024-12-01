import React, { useState } from "react";
import emailjs from "emailjs-com";
import { addDoc, collection } from "firebase/firestore"; // Import Firestore functions
import { getFirestore } from "firebase/firestore"; // Import firestore from your config file

export const HelpSection = () => {
  const [feedback, setFeedback] = useState("");

  const firestore = getFirestore();

  const handleSubmit = () => {
    if (!feedback.trim()) {
      alert("Please enter your feedback.");
      return;
    }
  
    emailjs
      .send(
        "service_h750nv6", // Replace with your EmailJS service ID
        "template_vh0udak", // Replace with your EmailJS template ID
        { from_name: "User", // Replace with dynamic user input if available
          message: feedback, // Pass the feedback as `message`
          to_name: "EventHub", // Optional, matches {{to_name}} in your template }, // Data to send
        },
        "IEej5j-Bxu4chfoAF" // Replace with your EmailJS user ID
      )
      .then(
        (response) => {
          console.log("SUCCESS!", response.status, response.text);
          setFeedback(""); // Reset input
        },
        (error) => {
          console.error("FAILED...", error);  
        }
      );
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

        <p className="mt-4 text-gray-600">We value your input! Your feedback helps us improve our services.</p>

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
        <img src="/logodark.svg" alt="Logo" className="w-full h-auto rounded-lg" />
      </div>
    </div>
  );
};
