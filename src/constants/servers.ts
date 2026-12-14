import type { ServiceId } from "@/types";

export interface ServerSeed {
  id: string;
  name: string;
  region: string;
  serviceId: ServiceId;
  cores: number;
  memTotalGb: number;
  os: string;
}

export const SERVER_SEEDS: ServerSeed[] = [
  { id: "srv-use1-001", name: "api-gw-use1-01", region: "us-east-1", serviceId: "api-gateway", cores: 16, memTotalGb: 64, os: "Ubuntu 22.04" },
  { id: "srv-euw1-002", name: "api-gw-euw1-01", region: "eu-west-1", serviceId: "api-gateway", cores: 16, memTotalGb: 64, os: "Ubuntu 22.04" },
  { id: "srv-use1-003", name: "auth-use1-01", region: "us-east-1", serviceId: "auth-service", cores: 8, memTotalGb: 32, os: "Debian 12" },
  { id: "srv-euc1-004", name: "auth-euc1-01", region: "eu-central-1", serviceId: "auth-service", cores: 8, memTotalGb: 32, os: "Debian 12" },
  { id: "srv-use1-005", name: "pay-use1-01", region: "us-east-1", serviceId: "payment-service", cores: 16, memTotalGb: 64, os: "Ubuntu 22.04" },
  { id: "srv-usw2-006", name: "pay-usw2-01", region: "us-west-2", serviceId: "payment-service", cores: 16, memTotalGb: 64, os: "Ubuntu 22.04" },
  { id: "srv-usw2-007", name: "notify-usw2-01", region: "us-west-2", serviceId: "notification-service", cores: 8, memTotalGb: 32, os: "Debian 12" },
  { id: "srv-apse1-008", name: "notify-apse1-01", region: "ap-southeast-1", serviceId: "notification-service", cores: 8, memTotalGb: 32, os: "Debian 12" },
  { id: "srv-use1-009", name: "db-primary-use1", region: "us-east-1", serviceId: "database-service", cores: 32, memTotalGb: 256, os: "Ubuntu 22.04" },
  { id: "srv-euw1-010", name: "db-replica-euw1", region: "eu-west-1", serviceId: "database-service", cores: 32, memTotalGb: 256, os: "Ubuntu 22.04" },
  { id: "srv-apne1-011", name: "worker-apne1-01", region: "ap-northeast-1", serviceId: "background-workers", cores: 16, memTotalGb: 64, os: "Amazon Linux 2023" },
  { id: "srv-euc1-012", name: "worker-euc1-01", region: "eu-central-1", serviceId: "background-workers", cores: 16, memTotalGb: 64, os: "Amazon Linux 2023" },
];

