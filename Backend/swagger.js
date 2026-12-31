/**
 * OpenAPI 3.0 Swagger Specification for Aayush Institute Backend
 * Covers all 14 active API modules + health endpoint.
 */

const jsonBody = (example = {}, description = "Request payload") => ({
  required: true,
  description,
  content: {
    "application/json": {
      schema: { type: "object", example },
    },
  },
});

const multipartImageBody = (fieldName = "image") => ({
  required: true,
  content: {
    "multipart/form-data": {
      schema: {
        type: "object",
        properties: {
          [fieldName]: { type: "string", format: "binary" },
        },
        required: [fieldName],
      },
    },
  },
});

const pathParam = (name, description = "Resource ID") => ({
  name,
  in: "path",
  required: true,
  schema: { type: "string" },
  description,
});

const queryParam = (name, description = "") => ({
  name,
  in: "query",
  required: false,
  schema: { type: "string" },
  description,
});

const defaultResponses = {
  200: { description: "Success" },
  400: { description: "Bad Request" },
  404: { description: "Not Found" },
  500: { description: "Server Error" },
};

const op = (tag, summary, { params, body, auth = false, description } = {}) => {
  const spec = {
    tags: [tag],
    summary,
    responses: defaultResponses,
  };
  if (description) spec.description = description;
  if (params) spec.parameters = params;
  if (body) spec.requestBody = body;
  if (auth) spec.security = [{ bearerAuth: [] }];
  return spec;
};

export const swaggerDocument = {
  openapi: "3.0.3",
  info: {
    title: "Aayush Institute Student Portal & CMS API",
    version: "1.0.0",
    description:
      "Complete REST API documentation for Aayush Institute Frontend, Admin Panel, Student/Staff Auth, Courses, Inquiries, CMS, and Media Uploads.",
  },
  servers: [
    { url: "https://backendapi.aayushinstitute.com", description: "Production (Hostinger VPS)" },
    { url: "http://localhost:4001", description: "Local Development" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },
  tags: [
    { name: "Health", description: "Server health check" },
    { name: "Auth & Admins", description: "Login, Registration, Approvals, Admin management & Password Reset (/api/auth)" },
    { name: "Courses", description: "Courses, Syllabus, Priority, Bulk Actions & QR Upload (/api/courses)" },
    { name: "Users", description: "Students, Staff & Alumni management (/api/users)" },
    { name: "Inquiries", description: "Admissions, OTP verification & Leads (/api/inquiry & /api/user/admin/admission)" },
    { name: "Blogs", description: "Blog posts CRUD & ordering (/api/blogs)" },
    { name: "News", description: "News & Batch announcements (/api/news)" },
    { name: "Testimonials", description: "Student reviews & testimonials (/api/testimonials)" },
    { name: "Site Settings", description: "Homepage CMS, Contact, FAQ, T&C & Media Uploads (/api/site-settings)" },
    { name: "Carousel", description: "Hero / Banner carousel slides (/api/carousel)" },
    { name: "Footer", description: "Footer links & sections (/api/footer)" },
    { name: "Subscribers", description: "Newsletter subscribers (/api/subscribers)" },
    { name: "Categories", description: "Course categories (/api/categories)" },
    { name: "About", description: "About section CMS (/api/about)" },
    { name: "Institute", description: "Institute profile info (/api/institute)" },
  ],
  paths: {
    "/": {
      get: op("Health", "Health check / CORS status"),
    },

    // ── 1. AUTH & ADMINS (/api/auth) ──
    "/api/auth/login": {
      post: op("Auth & Admins", "Login (Admin, Staff, Alumni, Student)", {
        body: jsonBody({ email: "admin@example.com", password: "yourpassword", roleHint: "admin" }),
      }),
    },
    "/api/auth/register": {
      post: op("Auth & Admins", "Register new user account", {
        body: jsonBody({ name: "Rahul", email: "user@example.com", phone: "9876543210", password: "secret", role: "student" }),
      }),
    },
    "/api/auth/register-request": {
      post: op("Auth & Admins", "Submit registration request (requires admin approval for staff/alumni)", {
        body: jsonBody({ name: "Faculty Name", email: "staff@example.com", phone: "9876543210", password: "secret", role: "staff", department: "IT" }),
      }),
    },
    "/api/auth/approve-user/{id}": {
      put: op("Auth & Admins", "Approve or reject pending Staff/Alumni account", {
        auth: true,
        params: [pathParam("id", "User ID")],
        body: jsonBody({ action: "approve", remarks: "Verified" }),
      }),
    },
    "/api/auth/stats": {
      get: op("Auth & Admins", "Get dashboard counts (courses, inquiries, users, admins)", { auth: true }),
    },
    "/api/auth/admins": {
      get: op("Auth & Admins", "List all admin accounts", { auth: true }),
      post: op("Auth & Admins", "Create a new admin account", {
        auth: true,
        body: jsonBody({ name: "Admin", email: "newadmin@example.com", password: "secret", role: "Admin", status: "active", phone: "" }),
      }),
    },
    "/api/auth/admins/{id}": {
      put: op("Auth & Admins", "Update admin profile", {
        auth: true,
        params: [pathParam("id", "Admin ID")],
        body: jsonBody({ name: "Updated Name", role: "Admin", status: "active", phone: "9876543210" }),
      }),
      delete: op("Auth & Admins", "Delete admin account", {
        auth: true,
        params: [pathParam("id", "Admin ID")],
      }),
    },
    "/api/auth/admins/{id}/status": {
      patch: op("Auth & Admins", "Update admin status (active/pending/suspended)", {
        auth: true,
        params: [pathParam("id", "Admin ID")],
        body: jsonBody({ status: "active" }),
      }),
    },
    "/api/auth/forgot-password": {
      post: op("Auth & Admins", "Generate password reset token", {
        body: jsonBody({ email: "user@example.com" }),
      }),
    },
    "/api/auth/reset-password/{token}": {
      post: op("Auth & Admins", "Reset password using reset token", {
        params: [pathParam("token", "JWT reset token")],
        body: jsonBody({ password: "newStrongPassword" }),
      }),
    },

    // ── 2. COURSES (/api/courses) ──
    "/api/courses": {
      get: op("Courses", "Get all courses (filterable & sorted by priority)", {
        params: [
          queryParam("programType", "course | corporate | university | liveproject | all"),
          queryParam("categoryId", "Filter by categoryId"),
          queryParam("search", "Search by title/name/categoryName"),
          queryParam("reset", "Set 'true' to re-seed default courses"),
        ],
      }),
      post: op("Courses", "Create a new course", {
        auth: true,
        body: jsonBody({ title: "Full Stack Web Development", categoryName: "Software & Web", duration: "6 Months", fees: "₹ 45,000/-", status: "Published" }),
      }),
    },
    "/api/courses/{id}": {
      get: op("Courses", "Get single course by ID", { params: [pathParam("id", "Course ID")] }),
      put: op("Courses", "Update course details (including syllabusModules, projectsList, courseFaqs)", {
        auth: true,
        params: [pathParam("id", "Course ID")],
        body: jsonBody({ title: "Updated Course", fees: "₹ 50,000/-", detailedOverview: "Updated overview" }),
      }),
      patch: op("Courses", "Toggle course visibility", {
        auth: true,
        params: [pathParam("id", "Course ID")],
        body: jsonBody({ visible: true }),
      }),
      delete: op("Courses", "Delete a course", { auth: true, params: [pathParam("id", "Course ID")] }),
    },
    "/api/courses/{id}/priority": {
      patch: op("Courses", "Set course priority order (1 = top)", {
        auth: true,
        params: [pathParam("id", "Course ID")],
        body: jsonBody({ order: 1 }),
      }),
    },
    "/api/courses/bulk-action": {
      post: op("Courses", "Bulk publish, unpublish, archive, or delete courses", {
        auth: true,
        body: jsonBody({ action: "publish", ids: ["courseId1", "courseId2"] }),
      }),
    },
    "/api/courses/upload-qr": {
      post: op("Courses", "Upload course-specific WhatsApp QR image", {
        auth: true,
        body: multipartImageBody("image"),
      }),
    },
    "/api/courses/seed": {
      get: op("Courses", "Re-seed initial courses into MongoDB"),
    },

    // ── 3. USERS (/api/users) ──
    "/api/users": {
      get: op("Users", "Get all users (students, staff, alumni)", { auth: true }),
      post: op("Users", "Create a user", {
        auth: true,
        body: jsonBody({ name: "Student Name", email: "student@example.com", role: "student", phone: "9876543210" }),
      }),
    },
    "/api/users/{id}": {
      get: op("Users", "Get single user by ID", { auth: true, params: [pathParam("id", "User ID")] }),
      put: op("Users", "Update user by ID", { auth: true, params: [pathParam("id", "User ID")], body: jsonBody({ name: "Updated Name" }) }),
      delete: op("Users", "Delete user by ID", { auth: true, params: [pathParam("id", "User ID")] }),
    },
    "/api/users/clear-all": {
      delete: op("Users", "Delete all users", { auth: true }),
    },
    "/api/users/upload-photo": {
      post: op("Users", "Upload user profile photo", { auth: true, body: multipartImageBody("photo") }),
    },
    "/api/users/seed-faculty": {
      post: op("Users", "Seed sample faculty accounts", { auth: true }),
    },
    "/api/users/seed": {
      get: op("Users", "Seed sample users"),
    },

    // ── 4. INQUIRIES (/api/inquiry) ──
    "/api/inquiry/send-otp": {
      post: op("Inquiries", "Send OTP for admission/inquiry verification", {
        body: jsonBody({ email: "student@example.com", phone: "9876543210" }),
      }),
    },
    "/api/inquiry/verify-otp": {
      post: op("Inquiries", "Verify OTP for inquiry", {
        body: jsonBody({ email: "student@example.com", otp: "123456" }),
      }),
    },
    "/api/inquiry": {
      post: op("Inquiries", "Submit new admission inquiry / lead", {
        body: jsonBody({ name: "Applicant", phone: "9876543210", email: "applicant@example.com", course: "Web Designing", message: "Need fee details" }),
      }),
    },
    "/api/inquiry/{id}": {
      put: op("Inquiries", "Update inquiry", { auth: true, params: [pathParam("id", "Inquiry ID")], body: jsonBody({ status: "Contacted" }) }),
      patch: op("Inquiries", "Partially update inquiry status", { auth: true, params: [pathParam("id", "Inquiry ID")], body: jsonBody({ status: "Enrolled" }) }),
      delete: op("Inquiries", "Delete inquiry", { auth: true, params: [pathParam("id", "Inquiry ID")] }),
    },
    "/api/inquiry/clear-all/records": {
      delete: op("Inquiries", "Clear all inquiry records", { auth: true }),
    },
    "/api/inquiry/seed": {
      get: op("Inquiries", "Seed sample inquiries"),
    },

    // ── 5. BLOGS (/api/blogs) ──
    "/api/blogs": {
      get: op("Blogs", "Get all blogs"),
      post: op("Blogs", "Create a new blog post", { auth: true, body: jsonBody({ title: "Blog Title", shortDescription: "Summary", longDescription: "Content" }) }),
    },
    "/api/blogs/{id}": {
      get: op("Blogs", "Get single blog by ID", { params: [pathParam("id", "Blog ID")] }),
      put: op("Blogs", "Update blog post", { auth: true, params: [pathParam("id", "Blog ID")], body: jsonBody({ title: "Updated Title" }) }),
      delete: op("Blogs", "Delete blog post", { auth: true, params: [pathParam("id", "Blog ID")] }),
    },
    "/api/blogs/reorder": {
      put: op("Blogs", "Reorder blog posts", { auth: true, body: jsonBody({ order: [] }) }),
    },
    "/api/blogs/seed": {
      post: op("Blogs", "Seed sample blogs", { auth: true }),
    },

    // ── 6. NEWS (/api/news) ──
    "/api/news": {
      get: op("News", "Get all news & batch updates"),
      post: op("News", "Create news announcement", { auth: true, body: jsonBody({ title: "New Batch Starting", description: "Details..." }) }),
    },
    "/api/news/{id}": {
      get: op("News", "Get single news item", { params: [pathParam("id", "News ID")] }),
      put: op("News", "Update news item", { auth: true, params: [pathParam("id", "News ID")], body: jsonBody({ title: "Updated News" }) }),
      delete: op("News", "Delete news item", { auth: true, params: [pathParam("id", "News ID")] }),
    },
    "/api/news/{id}/toggle-visibility": {
      patch: op("News", "Toggle news item visibility", { auth: true, params: [pathParam("id", "News ID")] }),
    },

    // ── 7. TESTIMONIALS (/api/testimonials) ──
    "/api/testimonials": {
      get: op("Testimonials", "Get all student testimonials"),
      post: op("Testimonials", "Create student testimonial", { auth: true, body: jsonBody({ name: "Student", course: "MERN", quote: "Great experience!" }) }),
    },
    "/api/testimonials/{id}": {
      put: op("Testimonials", "Update testimonial", { auth: true, params: [pathParam("id", "Testimonial ID")], body: jsonBody({ quote: "Updated review" }) }),
      delete: op("Testimonials", "Delete testimonial", { auth: true, params: [pathParam("id", "Testimonial ID")] }),
    },
    "/api/testimonials/reorder": {
      put: op("Testimonials", "Reorder testimonials", { auth: true, body: jsonBody({ order: [] }) }),
    },
    "/api/testimonials/seed": {
      post: op("Testimonials", "Seed sample testimonials", { auth: true }),
    },

    // ── 8. SITE SETTINGS (/api/site-settings) ──
    "/api/site-settings": {
      get: op("Site Settings", "Get all homepage & site settings"),
      put: op("Site Settings", "Update site settings (hero, services, contact, aboutUs, faqsList, etc.)", {
        auth: true,
        body: jsonBody({ topBar: { phone: "+91-9311050670" } }),
      }),
    },
    "/api/site-settings/reset": {
      post: op("Site Settings", "Reset site settings to defaults", { auth: true }),
    },
    "/api/site-settings/upload-hero-image": {
      post: op("Site Settings", "Upload hero background image", { auth: true, body: multipartImageBody("image") }),
    },
    "/api/site-settings/upload-qr-image": {
      post: op("Site Settings", "Upload global WhatsApp QR image", { auth: true, body: multipartImageBody("image") }),
    },

    // ── 9. CAROUSEL (/api/carousel) ──
    "/api/carousel": {
      get: op("Carousel", "Get all carousel slides"),
      post: op("Carousel", "Create carousel slide", { auth: true, body: jsonBody({ title: "Slide Title", imageUrl: "" }) }),
    },
    "/api/carousel/{id}": {
      put: op("Carousel", "Update carousel slide", { auth: true, params: [pathParam("id", "Slide ID")], body: jsonBody({ title: "Updated Slide" }) }),
      delete: op("Carousel", "Delete carousel slide", { auth: true, params: [pathParam("id", "Slide ID")] }),
    },
    "/api/carousel/{id}/toggle": {
      patch: op("Carousel", "Toggle carousel slide active state", { auth: true, params: [pathParam("id", "Slide ID")] }),
    },

    // ── 10. FOOTER (/api/footer) ──
    "/api/footer": {
      get: op("Footer", "Get footer links, sections & copyright"),
      post: op("Footer", "Create or save footer config", { auth: true, body: jsonBody({ mainLinks: [], sections: [], copyrightText: "" }) }),
    },
    "/api/footer/{id}": {
      put: op("Footer", "Update footer config by ID", { auth: true, params: [pathParam("id", "Footer ID")], body: jsonBody({ copyrightText: "Aayush Institute" }) }),
      delete: op("Footer", "Delete footer config by ID", { auth: true, params: [pathParam("id", "Footer ID")] }),
    },

    // ── 11. SUBSCRIBERS (/api/subscribers) ──
    "/api/subscribers": {
      get: op("Subscribers", "Get all newsletter subscribers", { auth: true }),
      post: op("Subscribers", "Add newsletter subscriber", { body: jsonBody({ email: "subscriber@example.com" }) }),
    },
    "/api/subscribers/{id}": {
      put: op("Subscribers", "Update subscriber", { auth: true, params: [pathParam("id", "Subscriber ID")], body: jsonBody({ email: "updated@example.com" }) }),
      delete: op("Subscribers", "Delete subscriber", { auth: true, params: [pathParam("id", "Subscriber ID")] }),
    },

    // ── 12. CATEGORIES (/api/categories) ──
    "/api/categories": {
      get: op("Categories", "Get all course categories"),
      post: op("Categories", "Create course category", { auth: true, body: jsonBody({ categoryId: "software", label: "Software & Web" }) }),
    },
    "/api/categories/{categoryId}": {
      delete: op("Categories", "Delete course category by categoryId", { auth: true, params: [pathParam("categoryId", "Category ID")] }),
    },

    // ── 13. ABOUT (/api/about) ──
    "/api/about": {
      get: op("About", "Get about section content"),
      post: op("About", "Create about section content", { auth: true, body: jsonBody({ title: "About Us", description: "..." }) }),
      put: op("About", "Update about section content", { auth: true, body: jsonBody({ title: "About Us", description: "..." }) }),
    },

    // ── 14. INSTITUTE (/api/institute) ──
    "/api/institute": {
      get: op("Institute", "Get institute details"),
      put: op("Institute", "Update institute details", { auth: true, body: jsonBody({ name: "Aayush Institute of Professional Studies" }) }),
    },
  },
};
