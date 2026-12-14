<template>
  <main class="section">
    <h1 class="title">Account</h1>
    <p>{{ $auth.$state.user?.name }}</p>
    <p v-for="scope in ['user', 'test', 'admin']" :key="scope">
      {{ scope }}: {{ $auth.hasScope(scope) }}
    </p>
    <div class="buttons mt-4">
      <button class="button" @click="$auth.fetchUser()">Fetch User</button>
      <button class="button" @click="$auth.logout()">Logout</button>
    </div>
  </main>
</template>
