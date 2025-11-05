# Los del Pueblo - Social App Prototype

This is a frontend prototype for a local social media application called "Los del Pueblo". It's built with vanilla HTML, CSS, and JavaScript, and uses `localStorage` to simulate a backend.

## How to Run

1.  Clone this repository to your local machine.
2.  Open the `index.html` file in your web browser.

That's it! The application will run directly in your browser.

## Features

*   **Feed:** A main feed of posts from different users.
*   **User Profiles:** Simple user profiles with a bio and a grid of their posts.
*   **Interactions:** Simulated likes and comments on posts.
*   **Content Creation:** A modal to create new text, image, or video posts.
*   **Responsive Design:** A mobile-first design that adapts to desktop screens.

## Data Simulation with `localStorage`

This prototype uses `localStorage` to store and retrieve data for users and posts. The initial data is defined in `app.js` and is loaded into `localStorage` when the application is first run. All interactions (likes, comments, new posts) update the data in `localStorage`.

To reset the data to its original state, you can clear your browser's `localStorage` for this page.

## Future Backend Integration

To connect this prototype to a real backend, you would need to replace the `localStorage` functions in `app.js` with API calls. Here's a summary of the functions to update:

*   `initData()`: Instead of loading sample data into `localStorage`, this function would fetch initial data (e.g., posts and users) from your backend API.
*   `getData(key)`: This would be replaced with functions that make `GET` requests to your API (e.g., `getPosts()`, `getUsers()`).
*   `toggleLike(postId)`: This function would send a `POST` or `PUT` request to your API to update the like count for a post.
*   `addComment(postId)`: This would send a `POST` request to your API to add a new comment to a post.
*   `createPost(event)`: This function would send a `POST` request to your API with the new post data.

You would also need to implement user authentication and manage user sessions, which are not included in this prototype.
