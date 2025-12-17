
// NOTE: In a real production app, never expose API keys on the client side.
// This is for the Hackathon Prototype / Demo environment only.

export const YELP_API_KEY = "c0Ti_j5ZrcQ7NdIEaTi9VlnzLmTpcbp_1K6x0cQi8jfLiE47JrCPFQ25FuLqKTpu4leIVzOjp9VrKeFY7Zi42qVMYisNHu4r3uB0kTE9QsiJan8HxNMcQPn0kg07aXYx";

// Changed from cors-anywhere to corsproxy.io to avoid the 403 "Request Temporary Access" requirement
export const YELP_PROXY_URL = "https://corsproxy.io/?"; 

export const MOCK_YELP_DATA = {
  id: "joes-burgers",
  name: "Joe's Burger Lab",
  image_url: "https://s3-media0.fl.yelpcdn.com/bphoto/K221X3ZJ77cM2hP2Z27G8g/l.jpg",
  rating: 4.5,
  price: "$$",
  categories: [{ alias: "burgers", title: "Burgers" }, { alias: "bars", title: "Bars" }],
  review_count: 120,
  location: {
    address1: "123 Main St",
    city: "San Francisco"
  }
};
