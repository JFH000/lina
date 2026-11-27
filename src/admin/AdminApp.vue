<template>
  <div class="admin-body">
    <p v-if="vista === 'comprobando'" class="cargando script">Un momento…</p>

    <!-- ---------- Entrada con contraseña ---------- -->
    <main v-else-if="vista === 'login'" class="login">
      <form class="login-tarjeta" @submit.prevent="entrar">
        <img class="login-sticker" src="/foto.png" alt="" />
        <h1 class="login-titulo script">Panel de cupones</h1>
        <label class="campo">
          <span class="campo-etiqueta">Contraseña</span>
          <input
            ref="campoPassword"
            v-model="password"
            type="password"
            autocomplete="current-password"
            required
            :disabled="entrando"
          />
        </label>
        <p v-if="errorLogin" class="mensaje-error" role="alert">{{ errorLogin }}</p>
        <button type="submit" class="btn btn-primario" :disabled="entrando || !password">
          {{ entrando ? 'Entrando…' : 'Entrar' }}
        </button>
      </form>
    </main>

    <!-- ---------- Panel ---------- -->
    <main v-else class="panel">
      <header class="cabecera">
        <div class="cabecera-texto">
          <h1 class="titulo script">Cupones</h1>
          <p v-if="cupones.length" class="resumen">{{ resumen }}</p>
        </div>
        <div class="cabecera-acciones">
          <button type="button" class="btn btn-texto" @click="salir">Cerrar sesión</button>
          <button type="button" class="btn btn-primario nuevo" @click="abrirFormulario(null)">
            <span aria-hidden="true">+</span> Nuevo cupón
          </button>
        </div>
      </header>

      <p v-if="errorPanel" class="mensaje-error panel-error" role="alert">
        {{ errorPanel }}
        <button v-if="!cupones.length" type="button" class="btn btn-texto" @click="cargar">Reintentar</button>
      </p>

      <p v-if="cargando" class="cargando-lista">Cargando cupones…</p>

      <section v-else-if="!cupones.length && !errorPanel" class="vacio">
        <img src="/foto.png" alt="" />
        <p class="vacio-titulo script">Todavía no hay cupones</p>
        <p>Crea el primero: ponle un título, una descripción y algunas fotos.</p>
        <button type="button" class="btn btn-primario" @click="abrirFormulario(null)">Crear el primer cupón</button>
      </section>

      <section v-else class="lista" aria-label="Lista de cupones">
        <CuponTarjeta
          v-for="cupon in cupones"
          :key="cupon.id"
          :cupon="cupon"
          :cambiando="ocupados.has(cupon.id)"
          :eliminando="ocupados.has(cupon.id)"
          @cambiar-estado="(estado) => cambiarEstado(cupon, estado)"
          @ver-qr="cuponQr = cupon"
          @editar="abrirFormulario(cupon)"
          @eliminar="eliminar(cupon)"
        />
      </section>
    </main>

    <CuponForm
      v-if="formulario.abierto"
      :cupon="formulario.cupon"
      @guardado="alGuardar"
      @cerrar="formulario.abierto = false"
      @sesion-vencida="sesionVencida"
    />
    <QrDialogo v-if="cuponQr" :cupon="cuponQr" @cerrar="cuponQr = null" />
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { api } from './api.js'
import CuponTarjeta from './CuponTarjeta.vue'
import CuponForm from './CuponForm.vue'
import QrDialogo from './QrDialogo.vue'

const vista = ref('comprobando') // comprobando | login | panel

// ---------- Login ----------
const password = ref('')
const entrando = ref(false)
const errorLogin = ref('')
const campoPassword = ref(null)

async function mostrarLogin(mensaje = '') {
  vista.value = 'login'
  errorLogin.value = mensaje
  await nextTick()
  campoPassword.value?.focus()
}

async function entrar() {
  entrando.value = true
  errorLogin.value = ''
  try {
    await api.entrar(password.value)
    password.value = ''
    vista.value = 'panel'
    cargar()
  } catch (err) {
    errorLogin.value = err.message
  } finally {
    entrando.value = false
  }
}

async function salir() {
  await api.salir().catch(() => {})
  cupones.value = []
  mostrarLogin()
}

function sesionVencida() {
  formulario.abierto = false
  cuponQr.value = null
  mostrarLogin('Tu sesión terminó. Vuelve a entrar con la contraseña.')
}

// ---------- Cupones ----------
const cupones = ref([])
const cargando = ref(false)
const errorPanel = ref('')
const ocupados = reactive(new Set())
const formulario = reactive({ abierto: false, cupon: null })
const cuponQr = ref(null)

const resumen = computed(() => {
  const usados = cupones.value.filter((c) => c.estado === 'usado').length
  const disponibles = cupones.value.length - usados
  const plural = (n, una, varias) => `${n} ${n === 1 ? una : varias}`
  return `${plural(disponibles, 'disponible', 'disponibles')} y ${plural(usados, 'usado', 'usados')}`
})

function manejarError(err) {
  if (err.status === 401) sesionVencida()
  else errorPanel.value = err.message
}

async function cargar() {
  cargando.value = true
  errorPanel.value = ''
  try {
    cupones.value = (await api.listar()).cupones
  } catch (err) {
    manejarError(err)
  } finally {
    cargando.value = false
  }
}

function reemplazar(cupon) {
  const i = cupones.value.findIndex((c) => c.id === cupon.id)
  if (i === -1) cupones.value.unshift(cupon)
  else cupones.value[i] = cupon
}

async function cambiarEstado(cupon, estado) {
  const anterior = { ...cupon }
  ocupados.add(cupon.id)
  errorPanel.value = ''
  reemplazar({ ...cupon, estado }) // se ve el cambio al instante
  try {
    reemplazar((await api.actualizar(cupon.id, { estado })).cupon)
  } catch (err) {
    reemplazar(anterior)
    manejarError(err)
  } finally {
    ocupados.delete(cupon.id)
  }
}

async function eliminar(cupon) {
  ocupados.add(cupon.id)
  errorPanel.value = ''
  try {
    await api.eliminar(cupon.id)
    cupones.value = cupones.value.filter((c) => c.id !== cupon.id)
  } catch (err) {
    manejarError(err)
  } finally {
    ocupados.delete(cupon.id)
  }
}

function abrirFormulario(cupon) {
  formulario.cupon = cupon
  formulario.abierto = true
}

function alGuardar(cupon) {
  const esNuevo = !formulario.cupon
  reemplazar(cupon)
  if (esNuevo) cuponQr.value = cupon // recién creado: mostrar su QR directamente
}

onMounted(async () => {
  try {
    const { autenticado } = await api.sesion()
    if (autenticado) {
      vista.value = 'panel'
      cargar()
    } else {
      mostrarLogin()
    }
  } catch (err) {
    mostrarLogin(err.message)
  }
})
</script>

<style scoped>
.cargando {
  display: grid;
  place-items: center;
  min-height: 100vh;
  min-height: 100svh;
  margin: 0;
  font-size: 1.8rem;
  color: var(--color-accent);
}

/* ---------- Login ---------- */

.login {
  min-height: 100vh;
  min-height: 100svh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
}

.login-tarjeta {
  width: min(100%, 380px);
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 30px 26px 28px;
  background: var(--papel);
  border: 1px solid var(--linea);
  border-radius: 24px;
  box-shadow: 0 24px 50px rgba(150, 60, 85, 0.12);
}

.login-sticker {
  width: 96px;
  align-self: center;
  border-radius: 14px;
}

.login-titulo {
  margin: 0 0 4px;
  text-align: center;
  font-size: 2.3rem;
  color: var(--color-accent);
  line-height: 1.1;
}

/* ---------- Panel ---------- */

.panel {
  width: min(100%, 1160px);
  margin: 0 auto;
  padding: max(20px, env(safe-area-inset-top)) 16px 48px;
}

.cabecera {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px 24px;
  margin-bottom: 24px;
}

.titulo {
  margin: 0;
  font-size: 2.8rem;
  line-height: 1;
  color: var(--color-accent);
}

.resumen {
  margin: 6px 0 0;
  color: var(--suave);
  font-size: 1.05rem;
}

.cabecera-acciones {
  display: flex;
  align-items: center;
  gap: 8px;
}

.panel-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.cargando-lista {
  color: var(--suave);
}

.lista {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
  gap: 16px;
}

.vacio {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
  padding: 48px 20px;
  border: 2px dashed var(--linea);
  border-radius: 24px;
}

.vacio img {
  width: 110px;
  margin-bottom: 6px;
  border-radius: 14px;
}

.vacio-titulo {
  margin: 0;
  font-size: 2rem;
  color: var(--color-accent);
}

.vacio p {
  margin: 0 0 10px;
  max-width: 30em;
}

@media (max-width: 640px) {
  .cabecera {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: start;
  }

  .titulo {
    font-size: 2.4rem;
  }

  .cabecera-acciones {
    display: contents;
  }

  .nuevo {
    grid-column: 1 / -1;
    width: 100%;
  }

  .lista {
    grid-template-columns: 1fr;
  }
}
</style>
