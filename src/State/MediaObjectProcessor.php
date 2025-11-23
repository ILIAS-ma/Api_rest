<?php

declare(strict_types=1);

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;
use App\Entity\MediaObject;
use Symfony\Component\DependencyInjection\Attribute\AsDecorator;
use Symfony\Component\DependencyInjection\Attribute\AutowireDecorated;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;

#[AsDecorator('api_platform.doctrine.orm.state.persist_processor')]
final class MediaObjectProcessor implements ProcessorInterface
{
    public function __construct(
        #[AutowireDecorated]
        private readonly ProcessorInterface $decorated,
        private readonly RequestStack $requestStack,
    ) {}

    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = []): mixed
    {
        if (!$data instanceof MediaObject) {
            return $this->decorated->process($data, $operation, $uriVariables, $context);
        }

        $request = $this->requestStack->getCurrentRequest();
        if ($request === null) {
            throw new BadRequestHttpException('Request not found');
        }

        // Gestion du multipart/form-data
        if ($request->headers->get('Content-Type')?->startsWith('multipart/form-data')) {
            $uploadedFile = $request->files->get('file');
            if ($uploadedFile !== null) {
                $data->setFile($uploadedFile);
            }
        }

        return $this->decorated->process($data, $operation, $uriVariables, $context);
    }
}
