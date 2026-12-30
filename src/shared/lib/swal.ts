import Swal, { type SweetAlertResult } from 'sweetalert2'

export const swalConfirm = (title: string, text = '', confirmText = 'Да'): Promise<SweetAlertResult> => {
  return Swal.fire({
    title,
    text,
    icon: 'warning',
    showCancelButton: true,
    reverseButtons: true,
    confirmButtonText: confirmText,
    cancelButtonText: 'Отмена',
    confirmButtonColor: '#28a745',
    cancelButtonColor: '#d33',
  })
}

export const swalSuccess = (title = 'Успешно!', text = ''): Promise<SweetAlertResult> => {
  return Swal.fire({
    title,
    text,
    icon: 'success',
    timer: 1500,
    showConfirmButton: false,
  })
}

export const swalError = (title = 'Ошибка', text = 'Что-то пошло не так'): Promise<SweetAlertResult> => {
  return Swal.fire({
    title,
    text,
    icon: 'error',
    confirmButtonColor: '#d33',
  })
}

export const showWriteError = (error: unknown, fallback: string) =>
  error instanceof Error && 'status' in error && error.status === 412
    ? swalError(
        'Данные уже изменены',
        'Скопируйте нужные правки и обновите страницу. Изменения из другой вкладки сохранены.',
      )
    : swalError('Ошибка', fallback)

export default Swal
