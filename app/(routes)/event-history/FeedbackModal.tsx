import React, { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { addDoc, collection } from 'firebase/firestore';
import { firestore } from '@/firebase/config';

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
    const [feedbackSuccess, setFeedbackSuccess] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await addDoc(collection(firestore, 'eventFeedback'), {
                eventId,
                ...feedback,
                submittedAt: new Date().toISOString(),
            });
            setFeedbackSuccess(true);
            setTimeout(() => {
                onClose();
                setFeedbackSuccess(false);
            }, 3000);
        } catch (error) {
            console.error('Error submitting feedback:', error);
            setErrorMessage('Failed to submit feedback. Please try again later.');
        }
    };

    const RadioGroup = ({ options, value, onChange, name }: {
        options: Rating[],
        value: Rating | null,
        onChange: (value: Rating) => void,
        name: string
    }) => (
        <div className="space-y-2">
            {options.map((option) => (
                <label key={option} className="flex items-center space-x-2">
                    <input
                        type="radio"
                        name={name}
                        value={option}
                        checked={value === option}
                        onChange={() => onChange(option)}
                        className="form-radio"
                    />
                    <span>{option}</span>
                </label>
            ))}
        </div>
    );

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-md max-h-[90vh] flex flex-col">
                <DialogHeader className="flex-shrink-0">
                    <DialogTitle>Event Feedback</DialogTitle>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto pr-6 -mr-6">
                    {feedbackSuccess && <p className="text-green-500">Feedback submitted successfully!</p>}
                    {errorMessage && <p className="text-red-500">{errorMessage}</p>}
                    
                    <form id="feedback-form" onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <p className="font-medium mb-2">How would you rate your overall experience at the event?</p>
                            <RadioGroup
                                options={['Excellent', 'Good', 'Average', 'Poor']}
                                value={feedback.overallExperience}
                                onChange={(value) => setFeedback(prev => ({ ...prev, overallExperience: value }))}
                                name="overallExperience"
                            />
                        </div>

                        <div>
                            <p className="font-medium mb-2">How would you rate the venue/location?</p>
                            <RadioGroup
                                options={['Excellent', 'Good', 'Average', 'Poor']}
                                value={feedback.venueRating}
                                onChange={(value) => setFeedback(prev => ({ ...prev, venueRating: value }))}
                                name="venueRating"
                            />
                        </div>

                        <div>
                            <p className="font-medium mb-2">How would you rate the knowledge and expertise of the speakers or facilitators?</p>
                            <RadioGroup
                                options={['Excellent', 'Good', 'Average', 'Poor']}
                                value={feedback.speakerRating}
                                onChange={(value) => setFeedback(prev => ({ ...prev, speakerRating: value }))}
                                name="speakerRating"
                            />
                        </div>

                        <div>
                            <p className="font-medium mb-2">What was your primary reason for attending this event?</p>
                            <div className="space-y-2">
                                {['Networking', 'Learning or gaining knowledge', 'Entertainment', 'Professional development', 'Other'].map((reason) => (
                                    <label key={reason} className="flex items-center space-x-2">
                                        <input
                                            type="radio"
                                            name="attendanceReason"
                                            value={reason}
                                            checked={feedback.attendanceReason === reason}
                                            onChange={() => setFeedback(prev => ({ ...prev, attendanceReason: reason as Reason }))}
                                            className="form-radio"
                                        />
                                        <span>{reason}</span>
                                    </label>
                                ))}
                            </div>
                            {feedback.attendanceReason === 'Other' && (
                                <input
                                    type="text"
                                    placeholder="Please specify"
                                    className="mt-2 w-full p-2 border rounded"
                                    value={feedback.otherReason || ''}
                                    onChange={(e) => setFeedback(prev => ({ ...prev, otherReason: e.target.value }))}
                                />
                            )}
                        </div>
                    </form>
                </div>

                <DialogFooter className="flex-shrink-0 mt-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 border rounded hover:bg-gray-100"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="feedback-form"
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                        Submit
                    </button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
