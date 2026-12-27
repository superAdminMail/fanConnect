import {
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js";
import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

countries.registerLocale(en);

type PhoneNormalizationResult =
  | {
      success: true;
      phoneNumber: string | null;
    }
  | {
      success: false;
      message: string;
    };

const countryAliases: Record<string, CountryCode> = {
  uk: "GB",
  "great britain": "GB",
  usa: "US",
  "united states of america": "US",
  uae: "AE",
};

function getCountryCode(country?: string | null): CountryCode | null {
  const normalizedCountry = country?.trim().toLowerCase();

  if (!normalizedCountry) {
    return null;
  }

  const alias = countryAliases[normalizedCountry];

  if (alias) {
    return alias;
  }

  const countryCode = countries.getAlpha2Code(normalizedCountry, "en");

  return countryCode ? (countryCode as CountryCode) : null;
}

export function normalizePhoneNumber(
  phone: string | null | undefined,
  country?: string | null,
): PhoneNormalizationResult {
  const input = phone?.trim();

  if (!input) {
    return {
      success: true,
      phoneNumber: null,
    };
  }

  const countryCode = getCountryCode(country);

  if (!countryCode && !input.startsWith("+")) {
    return {
      success: false,
      message:
        "Please include your international dialing code or provide a valid country.",
    };
  }

  const parsedPhone = parsePhoneNumberFromString(
    input,
    countryCode ?? undefined,
  );

  if (!parsedPhone || !parsedPhone.isValid()) {
    return {
      success: false,
      message: "Enter a valid phone number.",
    };
  }

  return {
    success: true,
    phoneNumber: parsedPhone.number,
  };
}
