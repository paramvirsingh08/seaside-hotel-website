$(function () {
    function restoreSubmitControls($form) {
        $form.find('input[type="submit"], button[type="button"], button[type="submit"]').each(function () {
            var $btn = $(this);
            var label = $btn.data('orig-label');
            if (label !== undefined) {
                if ($btn.is('input')) {
                    $btn.val(label);
                } else {
                    $btn.prop('type', 'submit').text(label);
                }
                $btn.prop('disabled', false).removeData('orig-label');
            }
        });
    }

    function showErrorList(errors) {
        var $errorBox = $('#error_message').empty();
        var $list = $('<ul></ul>');

        $.each(errors || {}, function (key, val) {
            $('<li></li>').text(key + ': ' + val).appendTo($list);
        });

        if ($list.children().length === 0) {
            $errorBox.text('Sorry, there was an error sending your form. Please try again.');
        } else {
            $errorBox.append($list);
        }

        $('#success_message').hide();
        $errorBox.show();
    }

    $('#contact_form').on('submit', function (e) {
        if ($(this).attr('data-ss-booking-form') === 'true') {
            return;
        }
        e.preventDefault();

        var $form = $(this);
        $('#error_message').hide();
        $('#success_message').hide();

        $form.find('input[type="submit"], button[type="submit"]').each(function () {
            var $btn = $(this);
            if ($btn.is('input')) {
                $btn.data('orig-label', $btn.val()).val('Sending ...').prop('disabled', true);
            } else {
                $btn.data('orig-label', $btn.text()).text('Sending ...').prop('type', 'button').prop('disabled', true);
            }
        });

        $.ajax({
            type: 'POST',
            url: 'handler.php',
            data: $form.serialize(),
            dataType: 'json',
            success: function (data) {
                if (data && data.result === 'success') {
                    $form.hide();
                    $('#success_message').show();
                    $('#error_message').hide();
                } else {
                    showErrorList(data ? data.errors : null);
                    restoreSubmitControls($form);
                }
            },
            error: function (xhr) {
                var errors = null;
                if (xhr.responseJSON && xhr.responseJSON.errors) {
                    errors = xhr.responseJSON.errors;
                } else if (xhr.status === 404 || xhr.status === 405) {
                    errors = {
                        server: 'Form backend requires a PHP server (handler.php is not executed on static hosting).'
                    };
                } else {
                    errors = {
                        server: 'Unable to submit the form right now. Please try again later.'
                    };
                }
                showErrorList(errors);
                restoreSubmitControls($form);
            }
        });
    });
});
