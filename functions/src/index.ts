import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as nodemailer from "nodemailer";

admin.initializeApp();

const gmailEmail = functions.config().gmail.email;
const gmailPassword = functions.config().gmail.password;

const mailTransport = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: gmailEmail,
    pass: gmailPassword,
  },
});

export const onFeedbackCreated = functions.firestore
    .document("feedback/{feedbackId}")
    .onCreate(async (snap, context) => {
      const feedbackData = snap.data();

      const mailOptions = {
        from: `"RenameIT Feedback" <${gmailEmail}>`,
        to: "hannaneelmehdi@gmail.com",
        subject: `New Feedback: ${feedbackData.category} - ${feedbackData.title || "Feature Request"}`,
        html: `
        <h1>New Feedback Submission</h1>
        <p><strong>ID:</strong> ${context.params.feedbackId}</p>
        <p><strong>Category:</strong> ${feedbackData.category}</p>
        <p><strong>Title:</strong> ${feedbackData.title || "N/A"}</p>
        <p><strong>Description:</strong></p>
        <pre>${feedbackData.description}</pre>
        <p><strong>Use Case:</strong></p>
        <pre>${feedbackData.useCase || "N/A"}</pre>
        <p><strong>Submitter Email:</strong> ${feedbackData.email || "Not provided"}</p>
        <p><strong>User ID:</strong> ${feedbackData.userId || "Anonymous"}</p>
        <p><strong>Route:</strong> ${feedbackData.route}</p>
      `,
      };

      try {
        await mailTransport.sendMail(mailOptions);
        console.log("New feedback email sent successfully.");
      } catch (error) {
        console.error("There was an error sending the email:", error);
      }
    });
