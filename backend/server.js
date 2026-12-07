require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const Feedback = require('./models/Feedback');

const app = express();

app.use(express.json());

app.post('/api/feedback', async (req, res) => {
    try {
        const { studentName, courseName, message, rating } = req.body;

        if (!studentName || !courseName || !message || rating === undefined) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        if (typeof rating !== 'number' || rating < 1 || rating > 5) {
            return res.status(400).json({
                message: 'Rating must be between 1 and 5'
            });
        }

        const feedback = new Feedback({
            studentName,
            courseName,
            message,
            rating
        });

        await feedback.save();

        res.status(201).json({
            message: 'Feedback submitted successfully',
            feedback
        });

    } catch (err) {
        res.status(500).json({
            message: 'Server Error'
        });
    }
});

app.get('/api/feedback', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 5;

        if (!Number.isInteger(page) || !Number.isInteger(limit) || page < 1 || limit < 1 || limit > 100) {
            return res.status(400).json({
                message: 'Invalid page or limit'
            });
        }

        const skip = (page - 1) * limit;

        const feedback = await Feedback.find()
            .sort({ _id: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Feedback.countDocuments();

        res.status(200).json({
            feedback,
            currentPage: page,
            totalRecords: total,
            totalPages: Math.ceil(total / limit)
        });

    } catch (err) {
        res.status(500).json({
            message: 'Server Error'
        });
    }
});

app.patch('/api/feedback/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({
                message: 'Status is required'
            });
        }

        if (!['Pending', 'Reviewed'].includes(status)) {
            return res.status(400).json({
                message: 'Invalid status'
            });
        }

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid feedback ID'
            });
        }

        const feedback = await Feedback.findByIdAndUpdate(
            id,
            { status },
            { returnDocument: 'after', runValidators: true }
        );

        if (!feedback) {
            return res.status(404).json({
                message: 'Feedback not found'
            });
        }

        res.status(200).json({
            message: 'Feedback status updated successfully',
            feedback
        });

    } catch (err) {
        res.status(500).json({
            message: 'Server Error'
        });
    }
});

if (require.main === module) {
    const PORT = process.env.PORT || 5000;
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/studentFeedback';

    mongoose.connect(MONGO_URI)
        .then(() => {
            console.log('MongoDB Connected');
            app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
        })
        .catch(err => {
            console.error(err.message);
            process.exit(1);
        });
}

module.exports = app;
