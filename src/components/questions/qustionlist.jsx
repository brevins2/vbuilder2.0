import React, { useEffect, useState } from "react";

const QuestionList = ({ questions, onSelectionChange }) => {
    const [questionSettings, setQuestionSettings] = useState(
        questions.map((q) => ({ ...q, selected: false }))
    );

    const handleToggleChange = (index) => {
        const updatedSettings = [...questionSettings];
        updatedSettings[index].selected = !updatedSettings[index].selected;
        setQuestionSettings(updatedSettings);
        onSelectionChange(updatedSettings);
    };

    const handleCountChange = (index, count) => {
        const updatedSettings = [...questionSettings];
        updatedSettings[index].count = count;
        setQuestionSettings(updatedSettings);
        onSelectionChange(updatedSettings);
    };
    
    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {questionSettings.map((questionType, index) => (
                <div key={index} style={{ marginBottom: "20px" }}>
                    <label className="inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={questionType.selected} onChange={() => handleToggleChange(index)} />
                        <div className={`relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-slate-700 dark:peer-focus:ring-slate-700 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-700 peer-checked:bg-orange-500`}></div>
                        <span className="text-sm font-medium text-gray-900 ms-3">
                            {questionType.type}
                        </span>
                    </label>

                    {questionType.selected && (
                        <div>
                            <label>
                                Set number of questions
                                <input type="number" value={questionType.count} min="0" onChange={(e) => handleCountChange(index, parseInt(e.target.value))} className="w-20 ml-2 border border-green-700 p-2 rounded outline-none" />
                            </label>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};

export default QuestionList