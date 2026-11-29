
test("API server should respond successfully", async () => {
    const response = await fetch("http://localhost:5000/");

    const message = await response.text();

    expect(response.status).toBe(200);
    expect(message).toContain("API is running");
});
