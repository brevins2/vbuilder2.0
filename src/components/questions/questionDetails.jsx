import React, { useEffect, useState } from "react";
import { Card, Checkbox, FormControl, Grid2, InputLabel, MenuItem, Select, TextField, Typography } from "@mui/material";
import { FaInfo } from "react-icons/fa";
import { useAuth } from "../../utils/AuthContext";
import axiosInstance from "../../utils/axiosInstance";

const AssessmentDetails = ({ assessment, onChange }) => {
    const [subjects, setSubjects] = useState([]);
    const handleInputChange = (e) => {
        const { name, value } = e.target;

        if (name === "subject") {
            const selectedSubject = subjects.find((subj) => subj.subject_id === value);
            onChange({
                ...assessment,
                subject: value,
                subject_title: selectedSubject?.name || ''
            });
        } else {
            onChange({ ...assessment, [name]: value });
        }
    };
    
    const { user } = useAuth();

    const getSubjectsOfOrganization = async () => {
        await axiosInstance.get(`subjects/organization/${user?.organizationId}`).then((response) => {
            setSubjects(response.data.data);
        }).catch(() => {
            setSubjects([]);
        })
    }

    useEffect(() => {
        getSubjectsOfOrganization();
    }, [])

    return (
        <div className="mt-3">
            <Grid2 xs={12} sm={6} className="my-4">
                <Card style={{ display: "flex", borderLeft: "3px solid #ff5e00", padding: "10px" }}>
                    <FaInfo style={{ marginRight: "10px" }} fontSize="15px" color="#ff5e00" />
                    <p style={{ fontSize: "12px", color: "grey" }}>
                        If you don&apos;t select the subject, this assessment will only be seen on vbuilder
                    </p>
                </Card>
            </Grid2>

            <FormControl fullWidth margin="normal">
                <InputLabel>Subject</InputLabel>
                <Select label="Subject" name="subject" value={assessment.subject} onChange={handleInputChange}>
                    {subjects?.map((subject, index) => (
                        <MenuItem key={index} value={subject.subject_id}>{subject.name}</MenuItem>
                    ))}
                </Select>
            </FormControl>
            <TextField label="Assessment Title" name="title" value={assessment.title} onChange={handleInputChange} fullWidth margin="normal" />
            <div className="flex gap-2">
                <TextField label="Pass Mark" name="passMark" type="number" value={assessment.passMark} onChange={handleInputChange} fullWidth margin="normal" />
                <TextField label="Total Marks" name="totalMarks" type="number" value={assessment.totalMarks} onChange={handleInputChange} fullWidth margin="normal" />
            </div>
            <TextField label="Instructions" name="instructions" value={assessment.instructions} onChange={handleInputChange} multiline rows={4} fullWidth margin="normal" />

            <TextField label="Start Date" name="date" type="date" value={assessment.date} onChange={handleInputChange} fullWidth margin="normal" InputLabelProps={{ shrink: true }} />
            {user?.organizationType === "Corporate" && <TextField label="End Date" name="endDate" type="date" value={assessment.endDate} onChange={handleInputChange} fullWidth margin="normal" InputLabelProps={{ shrink: true }} />}
            {user?.organizationType === "School" &&
                <div className="flex gap-2">
                    <TextField label="Start Time" name="startTime" type="time" value={assessment.startTime} onChange={handleInputChange} fullWidth margin="normal" InputLabelProps={{ shrink: true }} />
                    <TextField label="End Time" name="endTime" type="time" value={assessment.endTime} onChange={handleInputChange} fullWidth margin="normal" InputLabelProps={{ shrink: true }} />
                </div>
            }

            <label className="flex gap-1 items-center">
                <Checkbox onChange={handleInputChange} name="allowRedo" />
                <Typography variant="subtitle1">Check to allow redoing the assessment</Typography>
            </label>

            <FormControl fullWidth margin="normal">
                <InputLabel>Difficulty Level</InputLabel>
                <Select label="Difficulty Level" name="difficultyLevel" value={assessment.difficultyLevel} onChange={handleInputChange}>
                    <MenuItem value="Easy">Easy</MenuItem>
                    <MenuItem value="Medium">Medium</MenuItem>
                    <MenuItem value="Difficult">Difficult</MenuItem>
                </Select>
            </FormControl>
        </div>
    );
};

export default AssessmentDetails;
