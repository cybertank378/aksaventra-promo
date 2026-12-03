import { getAppConfig } from "@/core/config/app-config";
import { getHttpClient } from "@/core/http/http-client";
import type { CustomerAuthSessionResponseDTO } from "@/modules/customer/domain/dto/CustomerResponseDTO";
import type {
  LoginCustomerInput,
  RegisterCustomerInput,
} from "@/modules/customer/infrastructure/validators/customer.validator";

export class CustomerHttpClient {
  private readonly baseUrl: string;

  constructor(baseUrl = getAppConfig().apiEndpoints.customerAuth) {
    this.baseUrl = baseUrl;
  }

  public getSession(): Promise<CustomerAuthSessionResponseDTO> {
    return getHttpClient().get<CustomerAuthSessionResponseDTO>(this.baseUrl, {
      fallbackErrorMessage: "Gagal memeriksa sesi portal pelanggan.",
    });
  }

  public register(input: RegisterCustomerInput): Promise<CustomerAuthSessionResponseDTO> {
    return getHttpClient().post<CustomerAuthSessionResponseDTO>(
      this.baseUrl,
      { action: "register", ...input },
      {
        fallbackErrorMessage: "Pendaftaran akun sekolah gagal diproses.",
      },
    );
  }

  public login(input: LoginCustomerInput): Promise<CustomerAuthSessionResponseDTO> {
    return getHttpClient().post<CustomerAuthSessionResponseDTO>(
      this.baseUrl,
      { action: "login", ...input },
      {
        fallbackErrorMessage: "Gagal masuk ke Portal Pelanggan. Periksa email dan kata sandi Anda.",
      },
    );
  }

  public logout(): Promise<CustomerAuthSessionResponseDTO> {
    return getHttpClient().delete<CustomerAuthSessionResponseDTO>(this.baseUrl, undefined, {
      fallbackErrorMessage: "Gagal mengakhiri sesi Portal Pelanggan.",
    });
  }
}
