import { describe, expect, it } from "vitest";
import { adminLoginSchema, verifyAdminOtpSchema } from "./auth";
import { productFormSchema } from "./product";

describe("validations", () => {
  it("validates admin login and OTP schemas", () => {
    expect(
      adminLoginSchema.safeParse({
        email: "fashionhubsessionfh@gmail.com",
        password: "SecurePassword123!",
      }).success,
    ).toBe(true);

    expect(
      verifyAdminOtpSchema.safeParse({
        email: "fashionhubsessionfh@gmail.com",
        otp: "123456",
      }).success,
    ).toBe(true);

    expect(
      verifyAdminOtpSchema.safeParse({
        email: "fashionhubsessionfh@gmail.com",
        otp: "12ab",
      }).success,
    ).toBe(false);
  });

  it("validates product form schema", () => {
    const res = productFormSchema.safeParse({
      productName: "Aso-Oke Royale Bag",
      productType: "bags",
      description: "Handcrafted Nigerian luxury Aso-oke bag with leather trim",
      price: 85000,
      quantity: 12,
    });
    expect(res.success).toBe(true);
  });
});

