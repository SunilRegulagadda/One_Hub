function getApiErrorMessage(error, fallback) {
  const serverMessage = error.response?.data?.message;

  if (typeof serverMessage === "string" && serverMessage.trim()) {
    return serverMessage;
  }

  if (error.code === "ECONNABORTED") {
    return "The server took too long to respond. Please try again.";
  }

  if (!error.response) {
    return "Unable to reach OneHub. Check that the backend is running and try again.";
  }

  return fallback;
}

export default getApiErrorMessage;
