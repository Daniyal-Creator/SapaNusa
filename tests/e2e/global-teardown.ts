import { createAdminClient, TEST_EMAIL_DOMAIN } from "./accounts";

const USERS_PER_PAGE = 1000;

// Menghapus semua akun tes, termasuk yang tertinggal dari run yang gagal.
export default async function deleteTestAccounts() {
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.listUsers({
    perPage: USERS_PER_PAGE,
  });
  if (error) throw error;

  const testUsers = data.users.filter((user) =>
    user.email?.endsWith(TEST_EMAIL_DOMAIN),
  );
  await Promise.all(
    testUsers.map((user) => admin.auth.admin.deleteUser(user.id)),
  );
}
