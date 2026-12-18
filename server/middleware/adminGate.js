export function adminRouteUnavailable(_request, response) {
  response.status(503).json({
    message:
      "Product/category mutations are not implemented in Stage 3.",
  });
}
