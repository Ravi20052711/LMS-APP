# LMS Staff Training Guide

## 1. Role Management
- **Teacher:** Can create courses, modules, and lessons.
- **Student:** Can browse catalog, enroll, and learn.
- **Admin:** Has full access to all teacher features and system management.

## 2. Content Creation (For Teachers/Admins)
1. **Login:** Access the `/login` page with your credentials.
2. **Dashboard:** Navigate to "Instructor Portal" via the link in the Navbar.
3. **Create Course:** Click "+ Create Course". Enter a title and description.
4. **Manage Content:** 
   - Click "Manage" on your course card.
   - **Modules:** Add modules to group your lessons (e.g., "Week 1", "Introduction").
   - **Lessons:** Within each module, click "+ Add Lesson".
     - **Text:** Enter Markdown text for reading materials.
     - **Video:** Paste a YouTube or Vimeo URL.

## 3. Student Experience
- Students will see all active courses in the **Catalog**.
- To join a course, a student clicks "View Details" -> "Enroll Now".
- Once enrolled, the "Enroll" button changes to "Go to Classroom".
- **Classroom Player:** Students navigate lessons via the sidebar and mark them as "Complete" to track progress.

## 4. Tips for Success
- **Images/Media:** Use external hosting (like Imgur or S3) and link them in Markdown if needed.
- **Video URLs:** Ensure the video privacy settings on YouTube/Vimeo allow embedding.
- **Markdown:** Use `#` for headers, `*` for bullets, and ` ``` ` for code blocks.
