const express = require('express');
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static('public')); // Serve your frontend HTML file from 'public' folder

// Configure nodemailer transporter
const transporter = nodemailer.createTransport({
  service: 'gmail', // You can use other services like 'outlook', 'yahoo', etc.
  auth: {
    user: process.env.EMAIL_USER, // Your email address
    pass: process.env.EMAIL_PASS  // Your email password or app-specific password
  }
});

// Form submission endpoint
app.post('/submit-form', async (req, res) => {
  // --- DEBUGGING LINE ADDED BELOW ---
  console.log('Data received from frontend:', req.body);
  
  try {
    const { name, gender, age, email, address } = req.body;

    // Validate required fields
    if (!name || !gender || !age || !email || !address) {
      return res.status(400).json({ 
        success: false, 
        message: 'All fields are required' 
      });
    }

    // Email content
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.RECIPIENT_EMAIL, // Email where you want to receive form submissions
      subject: `New MaiHoonNa Waitlist Submission - ${name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #F97316; border-bottom: 3px solid #F97316; padding-bottom: 10px;">
            New Waitlist Submission
          </h2>
          
          <div style="background-color: #FFF1E6; padding: 20px; border-radius: 10px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #1F2937;">User Details</h3>
            
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 10px 0; font-weight: bold; width: 120px;">Name:</td>
                <td style="padding: 10px 0;">${name}</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; font-weight: bold;">Gender:</td>
                <td style="padding: 10px 0;">${gender}</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; font-weight: bold;">Age:</td>
                <td style="padding: 10px 0;">${age}</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; font-weight: bold;">Email:</td>
                <td style="padding: 10px 0;"><a href="mailto:${email}" style="color: #F97316;">${email}</a></td>
              </tr>
              <tr>
                <td style="padding: 10px 0; font-weight: bold; vertical-align: top;">Address:</td>
                <td style="padding: 10px 0;">${address}</td>
              </tr>
            </table>
          </div>
          
          <p style="color: #6B7280; font-size: 14px; margin-top: 30px;">
            Submitted on: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
          </p>
          
          <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 20px 0;">
          
          <p style="color: #9CA3AF; font-size: 12px; text-align: center;">
            MaiHoonNa - Always Present | © 2026 All rights reserved
          </p>
        </div>
      `,
      text: `
        New MaiHoonNa Waitlist Submission
        
        Name: ${name}
        Gender: ${gender}
        Age: ${age}
        Email: ${email}
        Address: ${address}
        
        Submitted on: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
      `
    };

    // Send email
    await transporter.sendMail(mailOptions);
    
    console.log(`Form submission received from ${name} (${email})`);
    
    res.status(200).json({ 
      success: true, 
      message: 'Form submitted successfully!' 
    });

  } catch (error) {
    console.error('Error processing form submission:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error submitting form. Please try again.' 
    });
  }
});


// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'Server is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Ready to receive form submissions!`);
});