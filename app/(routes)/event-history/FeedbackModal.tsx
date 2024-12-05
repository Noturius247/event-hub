import React, { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { addDoc, collection } from 'firebase/firestore';
import { firestore } from '@/firebase/config';
import { motion } from 'framer-motion';

interface FeedbackModalProps {
    isOpen: boolean;
    onClose: () => void;
    eventId: string;
}

type Rating = 'Excellent' | 'Good' | 'Average' | 'Poor';
type Reason = 'Networking' | 'Learning or gaining knowledge' | 'Entertainment' | 'Professional development' | 'Other';

interface FeedbackForm {
    overallExperience: Rating | null;
    venueRating: Rating | null;
    speakerRating: Rating | null;
    attendanceReason: Reason | null;
    otherReason?: string;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose, eventId }) => {
    const [feedback, setFeedback] = useState<FeedbackForm>({
        overallExperience: null,
        venueRating: null,
        speakerRating: null,
        attendanceReason: null,
    });
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await addDoc(collection(firestore, 'eventFeedback'), {
                eventId,
                ...feedback,
                submittedAt: new Date().toISOString(),
            });
            setToast({ message: 'Feedback submitted successfully!', type: 'success' });
            setTimeout(() => {
                setToast(null);
                onClose();
            }, 3000);
        } catch (error) {
            console.error('Error submitting feedback:', error);
            setToast({ message: 'Failed to submit feedback. Please try again later.', type: 'error' });
        }
    };

    const RatingInput = ({ label, value, onChange }: {
        label: string;
        value: Rating | null;
        onChange: (value: Rating) => void;
    }) => (
        <div className="space-y-2">
            <p className="font-medium text-gray-800 dark:text-gray-200">{label}</p>
            <div className="flex space-x-4">
                {['Excellent', 'Good', 'Average', 'Poor'].map((option) => (
                    <motion.div
                        key={option}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        className={`p-3 rounded-lg text-center cursor-pointer border transition ${
                            value === option
                                ? 'bg-gradient-to-r from-green-400 to-blue-500 text-white shadow-md'
                                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:shadow-lg'
                        }`}
                        onClick={() => onChange(option as Rating)}
                    >
                        {option}
                    </motion.div>
                ))}
            </div>
        </div>
    );

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-lg bg-opacity-80 backdrop-blur-lg rounded-xl shadow-xl border border-gray-200 dark:border-gray-800">
                <DialogHeader>
                    <DialogTitle className="text-lg font-extrabold text-center text-gray-800 dark:text-gray-100">
                        Share Your Feedback
                    </DialogTitle>
                </DialogHeader>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="p-6 space-y-8"
                >
                    {toast && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className={`p-4 rounded-lg shadow-lg text-center transition ${
                                toast.type === 'success'
                                    ? 'bg-green-500 text-white'
                                    : 'bg-red-500 text-white'
                            }`}
                        >
                            {toast.message}
                        </motion.div>
                    )}

                    <form id="feedback-form" onSubmit={handleSubmit}>
                        <RatingInput
                            label="How would you rate your overall experience?"
                            value={feedback.overallExperience}
                            onChange={(value) =>
                                setFeedback((prev) => ({
                                    ...prev,
                                    overallExperience: value,
                                }))
                            }
                        />
                        <RatingInput
                            label="How would you rate the venue/location?"
                            value={feedback.venueRating}
                            onChange={(value) =>
                                setFeedback((prev) => ({
                                    ...prev,
                                    venueRating: value,
                                }))
                            }
                        />
                        <RatingInput
                            label="How would you rate the speakers' expertise?"
                            value={feedback.speakerRating}
                            onChange={(value) =>
                                setFeedback((prev) => ({
                                    ...prev,
                                    speakerRating: value,
                                }))
                            }
                        />

                        <div className="space-y-2">
                            <p className="font-medium text-gray-800 dark:text-gray-200">
                                What was your primary reason for attending?
                            </p>
                            <select
                                value={feedback.attendanceReason || ''}
                                onChange={(e) =>
                                    setFeedback((prev) => ({
                                        ...prev,
                                        attendanceReason: e.target.value as Reason,
                                    }))
                                }
                                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="" disabled>
                                    Select a reason
                                </option>
                                {[
                                    'Networking',
                                    'Learning or gaining knowledge',
                                    'Entertainment',
                                    'Professional development',
                                    'Other',
                                ].map((reason) => (
                                    <option key={reason} value={reason}>
                                        {reason}
                                    </option>
                                ))}
                            </select>
                            {feedback.attendanceReason === 'Other' && (
                                <input
                                    type="text"
                                    placeholder="Please specify"
                                    value={feedback.otherReason || ''}
                                    onChange={(e) =>
                                        setFeedback((prev) => ({
                                            ...prev,
                                            otherReason: e.target.value,
                                        }))
                                    }
                                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            )}
                        </div>
                    </form>
                </motion.div>

                <DialogFooter className="flex justify-between mt-6">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-gray-600 bg-gray-200 rounded-lg hover:bg-gray-300 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                    >
                        Cancel
                    </button>
                    <motion.button
                        type="submit"
                        form="feedback-form"
                        whileHover={{ scale: 1.05 }}
                        className="px-4 py-2 text-white bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg shadow-md hover:shadow-lg"
                    >
                        Submit
                    </motion.button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
