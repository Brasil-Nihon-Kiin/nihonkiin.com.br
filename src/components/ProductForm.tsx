"use client"

import { useActionState, useRef } from "react"

import { save_product, type SaveProductState } from "@actions"
import { ImagePicker } from "./ContentForms"
import { errorTextClasses, inputClasses, labelClasses, primaryButtonClasses } from "@styles"

const ERRORS: Record<string, string> = {
  not_authorized: "Só administradores podem criar produtos.",
  invalid_fields:
    "Confira os campos: nome e preço são obrigatórios, e peso e medidas precisam ser números inteiros maiores que zero.",
  slug_taken: "Já existe um produto com esse endereço (slug).",
}

function NumberField({ name, label, hint, defaultValue }: { name: string; label: string; hint: string; defaultValue?: string }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className={labelClasses}>{label}</span>
      <input name={name} required inputMode="numeric" defaultValue={defaultValue} placeholder={hint} className={inputClasses} />
    </label>
  )
}

// Admin form to add a product to the store.
export function ProductForm() {
  const [state, action, pending] = useActionState<SaveProductState, FormData>(save_product, {})
  const imageRef = useRef<HTMLInputElement>(null)

  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Nome</span>
        <input name="name" required maxLength={200} className={inputClasses} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Endereço (slug)</span>
        <input name="slug" placeholder="gerado a partir do nome se ficar em branco" className={inputClasses} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Descrição</span>
        <textarea name="description" rows={4} maxLength={5000} className={inputClasses} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className={labelClasses}>Preço (R$)</span>
          <input name="price" required inputMode="decimal" placeholder="149,90" className={inputClasses} />
        </label>
        <NumberField name="stockQuantity" label="Estoque" hint="10" defaultValue="0" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField name="weightGrams" label="Peso (g)" hint="1200" />
        <NumberField name="heightCm" label="Altura (cm)" hint="5" />
        <NumberField name="widthCm" label="Largura (cm)" hint="45" />
        <NumberField name="lengthCm" label="Comprimento (cm)" hint="42" />
      </div>
      <p className="-mt-2 text-xs text-black/50">O peso e as medidas são usados para calcular o frete.</p>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Imagem (opcional, envie um arquivo)</span>
        <input ref={imageRef} name="imageUrl" className={inputClasses} />
        <ImagePicker
          label="Enviar imagem"
          onUploaded={(url) => {
            if (imageRef.current) imageRef.current.value = url
          }}
        />
      </label>
      <label className="flex items-center gap-2 text-sm text-black">
        <input type="checkbox" name="inactive" />
        Criar escondido (não aparece na loja)
      </label>
      <button type="submit" disabled={pending} className={`self-start ${primaryButtonClasses}`}>
        {pending ? "Salvando..." : "Criar produto"}
      </button>
      {state.errorCode && <p className={errorTextClasses}>{ERRORS[state.errorCode]}</p>}
    </form>
  )
}
